const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const isVercel = Boolean(process.env.VERCEL);
const UPLOAD_ROOT = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : isVercel
    ? path.join(os.tmpdir(), 'apexbuild-uploads')
    : path.join(__dirname, '../../uploads');
const IMAGE_DIR = path.join(UPLOAD_ROOT, 'images');
const DOC_DIR = path.join(UPLOAD_ROOT, 'docs');

function ensureUploadDirs() {
  [UPLOAD_ROOT, IMAGE_DIR, DOC_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });
}

if (!isVercel) {
  ensureUploadDirs();
}

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (allowed.includes(file.mimetype)) return cb(null, true);
    return cb(new Error('Only JPG, PNG, WebP, or AVIF image files are allowed.'));
  },
});

async function saveOptimizedWebp(buffer, prefix = 'img') {
  ensureUploadDirs();
  const sharp = require('sharp');
  const filename = `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.webp`;
  const target = path.join(IMAGE_DIR, filename);
  await sharp(buffer)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(target);
  return `/uploads/images/${filename}`;
}

const docStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    try {
      ensureUploadDirs();
      cb(null, DOC_DIR);
    } catch (err) {
      cb(err);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.webp'].includes(ext) ? ext : '.pdf';
    cb(null, `doc-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`);
  },
});

const docUpload = multer({
  storage: docStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExt = ['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.webp'];
    if (allowedExt.includes(ext)) return cb(null, true);
    return cb(new Error('Allowed file types: PDF, DOC, DOCX, JPG, PNG, WebP.'));
  },
});

module.exports = {
  UPLOAD_ROOT,
  imageUpload,
  saveOptimizedWebp,
  docUpload,
};
