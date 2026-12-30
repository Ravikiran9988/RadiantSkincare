const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const logger = require('../../utils/logger');
const { isValidId } = require('../../db/pgModel');
const { getPostgresPool } = require('../../db/pool');
const { getImageRetentionDays, EXT_BY_FORMAT, MIME_BY_FORMAT } = require('./imageValidationService');

const DEFAULT_STORAGE_ROOT = path.join(__dirname, '..', '..', 'uploads', 'assessments');
const IMAGE_MODEL_NAME = 'PrivateSkinImage';

function getStorageRoot() {
  const configured = (process.env.SKIN_IMAGE_STORAGE_DIR || '').trim();
  return configured || DEFAULT_STORAGE_ROOT;
}

function resolveStorageDriver() {
  const explicit = (process.env.SKIN_IMAGE_STORAGE_DRIVER || 'auto').trim().toLowerCase();
  if (explicit === 'database' || explicit === 'postgres') return 'database';
  if (explicit === 'filesystem' || explicit === 'disk') return 'filesystem';
  if ((process.env.SKIN_IMAGE_STORAGE_DIR || '').trim()) return 'filesystem';
  if ((process.env.DATABASE_URL || '').trim()) return 'database';
  return 'filesystem';
}

function isValidStorageUserId(userId) {
  return isValidId(String(userId || '').trim());
}

function normalizeUserSegment(userId) {
  const safeUser = String(userId || '').trim();
  if (!isValidStorageUserId(safeUser)) {
    throw new Error('Invalid user id for private image storage');
  }
  return safeUser;
}

function normalizeStorageKey(storageKey) {
  const key = String(storageKey || '').trim();
  if (!key || key !== path.basename(key) || key.includes('..') || !/^[A-Za-z0-9._-]+$/.test(key)) {
    throw new Error('Invalid private image storage key');
  }
  return key;
}

function getUserDir(userId) {
  const safeUser = normalizeUserSegment(userId);
  return path.join(getStorageRoot(), safeUser);
}

function getSafeFilePath(userId, storageKey) {
  const key = normalizeStorageKey(storageKey);
  const userDir = getUserDir(userId);
  const fullPath = path.resolve(userDir, key);
  const resolvedDir = path.resolve(userDir);
  if (!fullPath.startsWith(resolvedDir + path.sep)) {
    throw new Error('Invalid private image storage path');
  }
  return fullPath;
}

function getImageStorageStatus() {
  const retentionDays = getImageRetentionDays();
  const driver = resolveStorageDriver();
  const hasExplicitDir = Boolean((process.env.SKIN_IMAGE_STORAGE_DIR || '').trim());
  const durable = retentionDays <= 0 || driver === 'database' || hasExplicitDir;
  return {
    retentionDays,
    retentionEnabled: retentionDays > 0,
    driver: retentionDays <= 0 ? 'ephemeral_discard' : driver,
    durable,
  };
}

/**
 * Optionally retains an uploaded photo in owner-scoped private storage.
 * Retention is disabled by default (SKIN_IMAGE_RETENTION_DAYS=0), so photos are
 * discarded immediately after inference unless the operator opts in.
 * Supports both UUID user IDs (PostgreSQL) and 24-hex IDs.
 */
async function storePrivateImage({ userId, buffer, format }) {
  const retentionDays = getImageRetentionDays();
  if (retentionDays <= 0) {
    return { retained: false, storageKey: null, retentionUntil: null, retentionDays: 0, driver: 'ephemeral_discard' };
  }
  const safeUser = normalizeUserSegment(userId);
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('Image buffer is required for private storage');
  }
  const ext = EXT_BY_FORMAT[format];
  if (!ext) throw new Error('Unsupported image format for private storage');

  const storageKey = `${crypto.randomBytes(18).toString('hex')}${ext}`;
  const retentionUntil = new Date(Date.now() + retentionDays * 24 * 60 * 60 * 1000);
  const driver = resolveStorageDriver();

  if (driver === 'database') {
    const pool = getPostgresPool();
    const payload = {
      storageKey,
      userId: safeUser,
      format,
      mimeType: MIME_BY_FORMAT[format] || 'application/octet-stream',
      sizeBytes: buffer.length,
      dataBase64: buffer.toString('base64'),
      retentionUntil: retentionUntil.toISOString(),
    };
    await pool.query(
      `INSERT INTO app_records (model_name, record_id, user_id, data, expires_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, $5, now(), now())`,
      [IMAGE_MODEL_NAME, storageKey, safeUser, JSON.stringify(payload), retentionUntil]
    );
    return { retained: true, storageKey, retentionUntil, retentionDays, driver: 'database' };
  }

  const userDir = getUserDir(safeUser);
  const fullPath = getSafeFilePath(safeUser, storageKey);
  await fs.promises.mkdir(userDir, { recursive: true, mode: 0o700 });
  await fs.promises.writeFile(fullPath, buffer, { mode: 0o600, flag: 'wx' });
  return { retained: true, storageKey, retentionUntil, retentionDays, driver: 'filesystem' };
}

async function deleteStoredImage({ userId, storageKey }) {
  if (!storageKey) return { deleted: true, alreadyMissing: true };
  const safeUser = normalizeUserSegment(userId);
  const key = normalizeStorageKey(storageKey);

  let removedFromDb = false;
  if ((process.env.DATABASE_URL || '').trim()) {
    try {
      const pool = getPostgresPool();
      const res = await pool.query(
        `DELETE FROM app_records WHERE model_name = $1 AND record_id = $2 AND user_id = $3`,
        [IMAGE_MODEL_NAME, key, safeUser]
      );
      removedFromDb = (res?.rowCount || 0) > 0;
    } catch (err) {
      logger.warn('Database private image delete fallback triggered', { message: err.message });
    }
  }

  const fullPath = getSafeFilePath(safeUser, key);
  try {
    await fs.promises.unlink(fullPath);
    return { deleted: true, alreadyMissing: false };
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return { deleted: true, alreadyMissing: !removedFromDb };
    }
    throw err;
  }
}

async function readStoredImage({ userId, storageKey }) {
  if (!storageKey) return null;
  const safeUser = normalizeUserSegment(userId);
  const key = normalizeStorageKey(storageKey);

  if (resolveStorageDriver() === 'database' && (process.env.DATABASE_URL || '').trim()) {
    try {
      const pool = getPostgresPool();
      const res = await pool.query(
        `SELECT data, expires_at FROM app_records
         WHERE model_name = $1 AND record_id = $2 AND user_id = $3
         LIMIT 1`,
        [IMAGE_MODEL_NAME, key, safeUser]
      );
      const row = res?.rows?.[0];
      if (row) {
        if (row.expires_at && new Date(row.expires_at).getTime() <= Date.now()) {
          return null;
        }
        const b64 = row.data?.dataBase64;
        if (typeof b64 === 'string' && b64.length > 0) {
          return Buffer.from(b64, 'base64');
        }
      }
    } catch (err) {
      logger.warn('Database private image read failed', { message: err.message });
    }
  }

  const fullPath = getSafeFilePath(safeUser, key);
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
  for (const record of expired || []) {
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

  // Also purge any orphaned expired image blobs directly in database storage
  if ((process.env.DATABASE_URL || '').trim()) {
    try {
      const pool = getPostgresPool();
      await pool.query(
        `DELETE FROM app_records WHERE model_name = $1 AND expires_at IS NOT NULL AND expires_at <= $2`,
        [IMAGE_MODEL_NAME, now]
      );
    } catch {
      // ignore if pool is not initialized in pure unit tests
    }
  }

  return { checked: (expired || []).length, purged, failed };
}

module.exports = {
  getStorageRoot,
  resolveStorageDriver,
  isValidStorageUserId,
  getImageStorageStatus,
  storePrivateImage,
  deleteStoredImage,
  readStoredImage,
  purgeExpiredImages,
};
