const path = require('path');
const multer = require('multer');
const {
  MAX_IMAGE_BYTES,
  ALLOWED_EXT_REGEX,
  ALLOWED_MIME_REGEX,
  hasValidImageMagicBytes,
} = require('../services/skin/imageValidationService');

// Legacy exports kept for compatibility; uploads now stay in memory only.
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();
  if (ALLOWED_EXT_REGEX.test(ext) && ALLOWED_MIME_REGEX.test(mime)) {
    return cb(null, true);
  }
  return cb(new Error('Only JPEG, PNG, and WebP image files are allowed'));
};

const upload = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 20 },
  fileFilter,
});

module.exports = { upload, UPLOAD_DIR, hasValidImageMagicBytes, MAX_IMAGE_BYTES };
