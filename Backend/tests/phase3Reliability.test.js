const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const { randomUUID } = require('crypto');

process.env.JWT_SECRET = 'phase3_reliability_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';

const {
  isValidStorageUserId,
  resolveStorageDriver,
  getImageStorageStatus,
  storePrivateImage,
  readStoredImage,
  deleteStoredImage,
  purgeExpiredImages,
} = require('../services/skin/imageStorageService');
const SkinAssessment = require('../models/SkinAssessment');
const { createApp } = require('../server');

test('Phase 3 Production Config: render.yaml uses /ready and GET /ready exposes storage posture', async () => {
  const renderYaml = fs.readFileSync(path.resolve(__dirname, '..', '..', 'render.yaml'), 'utf8');
  assert.match(renderYaml, /healthCheckPath:\s*\/ready/);
  assert.match(renderYaml, /SKIN_IMAGE_RETENTION_DAYS[\s\S]*value:\s*0/);

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    const res = await fetch(`http://127.0.0.1:${port}/ready`);
    const body = await res.json();
    assert.ok([200, 503].includes(res.status));
    assert.ok(body.storage && typeof body.storage === 'object');
    assert.equal(typeof body.storage.retentionDays, 'number');
    assert.equal(typeof body.storage.driver, 'string');
    assert.equal(typeof body.storage.durable, 'boolean');
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Phase 3 Image Storage: UUIDv4 + 24-hex validation, ephemeral discard, path safety & filesystem lifecycle', async (t) => {
  const prevDays = process.env.SKIN_IMAGE_RETENTION_DAYS;
  const prevDir = process.env.SKIN_IMAGE_STORAGE_DIR;
  const prevDriver = process.env.SKIN_IMAGE_STORAGE_DRIVER;
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'rs-p3-img-'));

  t.after(async () => {
    if (prevDays === undefined) delete process.env.SKIN_IMAGE_RETENTION_DAYS;
    else process.env.SKIN_IMAGE_RETENTION_DAYS = prevDays;
    if (prevDir === undefined) delete process.env.SKIN_IMAGE_STORAGE_DIR;
    else process.env.SKIN_IMAGE_STORAGE_DIR = prevDir;
    if (prevDriver === undefined) delete process.env.SKIN_IMAGE_STORAGE_DRIVER;
    else process.env.SKIN_IMAGE_STORAGE_DRIVER = prevDriver;
    await fs.promises.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  });

  // Accepts both UUIDv4 (PostgreSQL) and 24-hex IDs, rejects unsafe/invalid IDs
  const uuidUser = randomUUID();
  const hexUser = '507f1f77bcf86cd799439011';
  assert.equal(isValidStorageUserId(uuidUser), true);
  assert.equal(isValidStorageUserId(hexUser), true);
  assert.equal(isValidStorageUserId('../etc/passwd'), false);
  assert.equal(isValidStorageUserId('user-123'), false);

  // Ephemeral default (retentionDays=0)
  process.env.SKIN_IMAGE_RETENTION_DAYS = '0';
  process.env.SKIN_IMAGE_STORAGE_DIR = tmpDir;
  process.env.SKIN_IMAGE_STORAGE_DRIVER = 'filesystem';
  const ephem = await storePrivateImage({
    userId: uuidUser,
    buffer: Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
    format: 'jpeg',
  });
  assert.equal(ephem.retained, false);
  assert.equal(ephem.storageKey, null);
  assert.equal(getImageStorageStatus().driver, 'ephemeral_discard');

  // Active retention stores/reads/deletes with UUID user directory cleanly
  process.env.SKIN_IMAGE_RETENTION_DAYS = '7';
  const sampleBuf = Buffer.from('fake-jpeg-bytes');
  const stored = await storePrivateImage({
    userId: uuidUser,
    buffer: sampleBuf,
    format: 'jpeg',
  });
  assert.equal(stored.retained, true);
  assert.equal(stored.driver, 'filesystem');
  assert.match(stored.storageKey, /^[a-f0-9]+\.jpg$/);

  const loaded = await readStoredImage({ userId: uuidUser, storageKey: stored.storageKey });
  assert.deepEqual(loaded, sampleBuf);

  // Path-traversal / wrong user isolation check
  await assert.rejects(
    () => readStoredImage({ userId: uuidUser, storageKey: '../escape.jpg' }),
    /Invalid private image storage key/
  );
  await assert.rejects(
    () => storePrivateImage({ userId: 'not-a-uuid', buffer: sampleBuf, format: 'jpeg' }),
    /Invalid user id/
  );

  // Cross-user key read under different UUID cannot access uuidUser's file
  const otherUuid = randomUUID();
  const wrongOwnerRead = await readStoredImage({ userId: otherUuid, storageKey: stored.storageKey });
  assert.equal(wrongOwnerRead, null);

  // Purge expired assessment cleanup removes retained filesystem photo cleanly
  const origFind = SkinAssessment.find;
  const origUpdateOne = SkinAssessment.updateOne;
  let updatedRecord = null;
  SkinAssessment.find = () => ({
    select: async () => [
      {
        _id: 'assess-exp-1',
        userId: uuidUser,
        image: { retained: true, storageKey: stored.storageKey, retentionUntil: new Date(Date.now() - 1000) },
      },
    ],
  });
  SkinAssessment.updateOne = async (filter, update) => {
    updatedRecord = { filter, update };
    return { modifiedCount: 1 };
  };

  try {
    const purgeResult = await purgeExpiredImages(new Date());
    assert.equal(purgeResult.purged, 1);
    assert.equal(purgeResult.failed, 0);
    assert.ok(updatedRecord);
    assert.equal(await readStoredImage({ userId: uuidUser, storageKey: stored.storageKey }), null);
  } finally {
    SkinAssessment.find = origFind;
    SkinAssessment.updateOne = origUpdateOne;
  }

  // Cleanup delete sanity
  const del = await deleteStoredImage({ userId: uuidUser, storageKey: stored.storageKey });
  assert.equal(del.deleted, true);

  // Auto driver prefers database when explicit storage dir is unset and DATABASE_URL present
  delete process.env.SKIN_IMAGE_STORAGE_DIR;
  delete process.env.SKIN_IMAGE_STORAGE_DRIVER;
  const prevDb = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'postgresql://example:test@localhost:5432/db';
  try {
    assert.equal(resolveStorageDriver(), 'database');
    assert.equal(getImageStorageStatus().durable, true);
  } finally {
    if (prevDb === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = prevDb;
  }
});
