const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const { connectDatabase, getDbMode } = require('./repositories/dataStore');
const { seedDatabase } = require('./seed');
const { UPLOAD_ROOT } = require('./middleware/upload');
const { runBackup } = require('../scripts/backup');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === 'production';
const isVercel = Boolean(process.env.VERCEL);

let initPromise = null;
async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDatabase();
      await seedDatabase();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

// Trust Render / reverse-proxy headers so rate limiting & client IPs work accurately
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", 'https:', "'unsafe-inline'"],
        fontSrc: ["'self'", 'https:', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        frameSrc: [
          "'self'",
          'https://www.google.com',
          'https://maps.google.com',
          'https://www.youtube.com',
          'https://www.youtube-nocookie.com',
          'https://player.vimeo.com',
        ],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: isProd ? [] : null,
      },
    },
  })
);

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  })
);
app.use(morgan(isProd ? 'combined' : 'dev'));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

// Serve uploaded images & documents
app.use('/uploads', express.static(UPLOAD_ROOT));

// Health check
app.get('/favicon.ico', (req, res) => res.status(204).end());

app.get('/api/health', async (req, res) => {
  try {
    await ensureInitialized();
    const missingEnv = [];
    if (isProd && !process.env.JWT_SECRET) missingEnv.push('JWT_SECRET');
    if (isProd && !process.env.ADMIN_PASSWORD) missingEnv.push('ADMIN_PASSWORD');
    if (isProd && !process.env.MONGO_URI) missingEnv.push('MONGO_URI');
    res.json({
      ok: true,
      dbMode: getDbMode(),
      runtime: isVercel ? 'vercel' : 'node',
      ...(missingEnv.length > 0 ? { missingEnv } : {}),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Ensure database & seed initialization runs once per cold start in serverless mode
app.use('/api', async (req, res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// Serve production React build if built
const clientDist = path.join(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);
  if (err.name === 'MulterError') {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

async function start() {
  await ensureInitialized();

  if (isProd && getDbMode() === 'local-json' && !process.env.DATA_DIR) {
    console.warn(
      '[DB:WARN] Production server is using local-json without DATA_DIR. Configure MONGO_URI (MongoDB Atlas) or a Persistent Disk so data persists across redeploys.'
    );
  }

  // Schedule daily automatic backup snapshot (every 24 hours)
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  setInterval(() => {
    runBackup().catch((err) => console.error('[BACKUP:AUTO]', err));
  }, ONE_DAY_MS);

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[API] ApexBuild Server running on http://0.0.0.0:${PORT} (DB: ${getDbMode()})`);
  });
}

if (!isVercel && require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = app;
