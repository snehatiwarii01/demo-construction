const fs = require('fs');
const os = require('os');
const path = require('path');
const { getRepo, getDbMode, connectDatabase } = require('../src/repositories/dataStore');

const isVercel = Boolean(process.env.VERCEL);
const BACKUP_DIR = process.env.BACKUP_DIR
  ? path.resolve(process.env.BACKUP_DIR)
  : isVercel
    ? path.join(os.tmpdir(), 'apexbuild-backups')
    : path.join(__dirname, '../backups');

const COLLECTIONS = [
  'SiteSettings',
  'Project',
  'Service',
  'Testimonial',
  'Inquiry',
  'CalculatorLead',
  'JobOpening',
  'JobApplication',
  'Vendor',
];

async function runBackup() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  const snapshot = {
    createdAt: new Date().toISOString(),
    dbMode: getDbMode(),
    collections: {},
  };

  for (const name of COLLECTIONS) {
    const repo = getRepo(name);
    snapshot.collections[name] = await repo.exportAll();
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filePath = path.join(BACKUP_DIR, `backup-${stamp}.json`);
  fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2), 'utf8');

  // Retain latest 30 daily snapshots
  const files = fs
    .readdirSync(BACKUP_DIR)
    .filter((f) => f.startsWith('backup-') && f.endsWith('.json'))
    .sort()
    .reverse();

  for (const oldFile of files.slice(30)) {
    fs.unlinkSync(path.join(BACKUP_DIR, oldFile));
  }

  console.log(`[BACKUP] Snapshot saved: ${filePath}`);
  return { filePath, filename: path.basename(filePath), createdAt: snapshot.createdAt };
}

if (require.main === module) {
  require('dotenv').config({ path: path.join(__dirname, '../.env') });
  connectDatabase()
    .then(() => runBackup())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[BACKUP] Error:', err);
      process.exit(1);
    });
}

module.exports = { runBackup, BACKUP_DIR };
