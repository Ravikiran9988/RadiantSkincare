const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const logger = require('../../utils/logger');
const { getImageRetentionDays, EXT_BY_FORMAT } = require('./imageValidationService');

const DEFAULT_STORAGE_ROOT = path.join(__dirname, '..', '..', 'uploads', 'assessments');

function getStorageRoot() {
  const configured = (process.env.SKIN_IMAGE_STORAGE_DIR || '').trim();
  return configured || DEFAULT_STORAGE_ROOT;
}

function getUserDir(userId) {
  const safeUser = String(userId || '');
  if (!/^[a-f0-9]{24}$/i.test(safeUser)) {
    throw new Error('Invalid user id for private image storage');
  }
  return path.join(getStorageRoot(), safeUser);
}

function getSafeFilePath(userId, storageKey) {
  const key = String(storageKey || '');
  if (!key || key !== path.basename(key) || key.includes('..') || !/^[A-Za-z0-9._-]+$/.test(key)) {
    throw new Error('Invalid private image storage key');
  }
  const userDir = getUserDir(userId);
  const fullPath = path.resolve(userDir, key);
  const resolvedDir = path.resolve(userDir);
  if (!fullPath.startsWith(resolvedDir + path.sep)) {
    throw new Error('Invalid private image storage path');
  }
  return fullPath;
}

/**
 * Optionally retains an uploaded photo in owner-scoped private storage.
 * Retention is disabled by default (SKIN_IMAGE_RETENTION_DAYS=0), so photos are
 * discarded immediately after inference unless the operator opts in.
 */
async function storePrivateImage({ userId, buffer, format }) {
  const retentionDays = getImageRetentionDays();
  if (retentionDays <= 0) {
    return { retained: false, storageKey: null, retentionUntil: null, retentionDays: 0 };
  }
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Image buffer is required for private storage');
  }
  const ext = EXT_BY_FORMAT[format];
  if (!ext) throw new Error('Unsupported image format for private storage');

  const storageKey = `${crypto.randomBytes(18).toString('hex')}${ext}`;
  const userDir = getUserDir(userId);
  const fullPath = getSafeFilePath(userId, storageKey);
  await fs.promises.mkdir(userDir, { recursive: true, mode: 0o700 });
  await fs.promises.writeFile(fullPath, buffer, { mode: 0o600, flag: 'wx' });
  const retentionUntil = new Date(Date.now() + retentionDays * 24 * 60 * 60 * 1000);
  return { retained: true, storageKey, retentionUntil, retentionDays };
}

async function deleteStoredImage({ userId, storageKey }) {
  if (!storageKey) return { deleted: true, alreadyMissing: true };
  const fullPath = getSafeFilePath(userId, storageKey);
  try {
    await fs.promises.unlink(fullPath);
    return { deleted: true, alreadyMissing: false };
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return { deleted: true, alreadyMissing: true };
    }
    throw err;
  }
}

async function readStoredImage({ userId, storageKey }) {
  if (!storageKey) return null;
  const fullPath = getSafeFilePath(userId, storageKey);
  try {
    return await fs.promises.readFile(fullPath);
  } catch (err) {
    if (err && err.code === 'ENOENT') return null;
    throw err;
  }
}

async function purgeExpiredImages(now = new Date()) {
  const SkinAssessment = require('../../models/SkinAssessment');
  const expired = await SkinAssessment.find({
    'image.retained': true,
    'image.retentionUntil': { $ne: null, $lte: now },
  }).select('+image.storageKey');

  let purged = 0;
  let failed = 0;
  for (const record of expired) {
    try {
      await deleteStoredImage({
        userId: record.userId,
        storageKey: record.image?.storageKey,
      });
      await SkinAssessment.updateOne(
        { _id: record._id, userId: record.userId },
        {
          $set: {
            'image.retained': false,
            'image.storageKey': null,
            'image.deletedAt': now,
          },
        }
      );
      purged += 1;
    } catch (err) {
      failed += 1;
      logger.error('Expired skin image cleanup failed', {
        assessmentId: String(record._id || ''),
        message: err.message,
      });
    }
  }
  return { checked: expired.length, purged, failed };
}

module.exports = {
  getStorageRoot,
  storePrivateImage,
  deleteStoredImage,
  readStoredImage,
  purgeExpiredImages,
};
