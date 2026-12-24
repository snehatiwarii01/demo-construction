const jwt = require('jsonwebtoken');

const DEV_FALLBACK_SECRET = 'apexbuild_dev_super_secret_change_in_production_2026';
const isProd = process.env.NODE_ENV === 'production';
const isVercel = Boolean(process.env.VERCEL);

function hasValidJwtSecret() {
  return Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET !== DEV_FALLBACK_SECRET);
}

function getJwtSecret() {
  if (isProd && !hasValidJwtSecret()) {
    const err = new Error('JWT_SECRET must be set to a strong, unique secret when NODE_ENV=production.');
    err.status = 500;
    throw err;
  }
  return process.env.JWT_SECRET || DEV_FALLBACK_SECRET;
}

if (isProd && !isVercel && !hasValidJwtSecret()) {
  throw new Error('JWT_SECRET must be set to a strong, unique secret when NODE_ENV=production.');
}

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

function signAdminToken(admin) {
  return jwt.sign(
    { id: admin._id, email: admin.email, name: admin.name, role: admin.role || 'admin' },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  let secret;
  try {
    secret = getJwtSecret();
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
  try {
    const decoded = jwt.verify(token, secret);
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid token. Please sign in again.' });
  }
}

module.exports = { signAdminToken, requireAdmin };
