const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'task08b_admin_cms_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const ContentItem = require('../models/ContentItem');
const ContentVersion = require('../models/ContentVersion');
const CatalogProduct = require('../models/CatalogProduct');
const IngredientRecord = require('../models/IngredientRecord');
const PlatformSetting = require('../models/PlatformSetting');
const AuditLog = require('../models/AuditLog');
const TrackedRoutine = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const BeautyJournalEntry = require('../models/BeautyJournalEntry');
const DailyCheckIn = require('../models/DailyCheckIn');
const UserChallengeParticipation = require('../models/UserChallengeParticipation');
const SavedContentItem = require('../models/SavedContentItem');
const { createApp } = require('../server');

const { sanitizeCsvCell, buildSafeCsv } = require('../services/admin/csvUtils');
const { sanitizeCmsText, pickAllowedPlatformSettings } = require('../services/admin/cmsSecurityService');

function makeQuery(result) {
  return {
    select: () => makeQuery(result),
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function makeDoc(plain, store, keyFn) {
  return {
    ...plain,
    toObject() {
      const copy = { ...this };
      delete copy.save;
      delete copy.toObject;
      return copy;
    },
    async save() {
      const idx = store.findIndex((i) => keyFn(i, this));
      const clean = this.toObject();
      if (!clean._id) clean._id = new mongoose.Types.ObjectId();
      this._id = clean._id;
      if (idx >= 0) store[idx] = clean;
      else store.push(clean);
      return this;
    },
  };
}

function signToken(user) {
  return jwt.sign(
    { id: String(user._id), role: user.role, tokenVersion: user.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app', expiresIn: '1h' }
  );
}

async function requestJson(baseUrl, path, { method = 'GET', token = null, body = null } = {}) {
  const url = new URL(path, baseUrl);
  const payload = body !== null ? JSON.stringify(body) : null;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (payload !== null) {
    headers['Content-Type'] = 'application/json';
    headers['Content-Length'] = Buffer.byteLength(payload);
  }
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null, raw }); }
        catch { resolve({ status: res.statusCode, data: raw, raw }); }
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

test('Task 08B: CSV formula-injection protection & CMS XSS sanitizer', () => {
  assert.equal(sanitizeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(sanitizeCsvCell('+cmd|calc'), "'+cmd|calc");
  assert.equal(sanitizeCsvCell('@alert'), "'@alert");
  const csv = buildSafeCsv(['metric', 'value'], [{ metric: '=BAD', value: 42 }]);
  assert.ok(csv.includes("'=BAD,42"));

  const clean = sanitizeCmsText('<script>alert(1)</script><b>Hello</b> <a href="javascript:evil()" onclick="x()">world</a>');
  assert.equal(clean.includes('<script'), false);
  assert.equal(clean.includes('javascript:'), false);
  assert.equal(clean.includes('onclick'), false);
  assert.ok(clean.includes('Hello'));

  const picked = pickAllowedPlatformSettings({ publicPlatformName: 'Radiant', apiKey: 'secret123', jwtSecret: 'nope' });
  assert.deepEqual(picked.rejectedKeys, ['apiKey', 'jwtSecret']);
});

test('Task 08B: CMS workflow, product validation, analytics, audit explorer & settings allowlist', async () => {
  const editorAdmin = {
    _id: new mongoose.Types.ObjectId(),
    role: 'admin',
    adminPermissions: ['admin.content.view', 'admin.content.create', 'admin.content.update'],
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  };
  const superAdmin = {
    _id: new mongoose.Types.ObjectId(),
    role: 'super_admin',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  };

  const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });

  const stores = { content: [], versions: [], products: [], ingredients: [], settings: [], audits: [] };
  const originals = {
    userFindById: User.findById,
    userCount: User.countDocuments,
    cFind: ContentItem.find,
    cFindOne: ContentItem.findOne,
    cCreate: ContentItem.create,
    cCount: ContentItem.countDocuments,
    vFind: ContentVersion.find,
    vCreate: ContentVersion.create,
    pFind: CatalogProduct.find,
    pFindOne: CatalogProduct.findOne,
    pCreate: CatalogProduct.create,
    pCount: CatalogProduct.countDocuments,
    iFind: IngredientRecord.find,
    iFindOne: IngredientRecord.findOne,
    iCreate: IngredientRecord.create,
    sFindOne: PlatformSetting.findOne,
    sUpsert: PlatformSetting.findOneAndUpdate,
    aFind: AuditLog.find,
    aCreate: AuditLog.create,
    trCount: TrackedRoutine.countDocuments,
    rlCount: RoutineLog.countDocuments,
    jCount: BeautyJournalEntry.countDocuments,
    ciCount: DailyCheckIn.countDocuments,
    chCount: UserChallengeParticipation.countDocuments,
    scCount: SavedContentItem.countDocuments,
  };

  User.findById = (id) => makeQuery([editorAdmin, superAdmin].find((u) => String(u._id) === String(id)) || null);
  User.countDocuments = async () => 10;
  TrackedRoutine.countDocuments = async () => 4;
  RoutineLog.countDocuments = async () => 12;
  BeautyJournalEntry.countDocuments = async () => 5;
  DailyCheckIn.countDocuments = async () => 6;
  UserChallengeParticipation.countDocuments = async () => 2;
  SavedContentItem.countDocuments = async () => 7;

  ContentItem.find = () => makeQuery(stores.content);
  ContentItem.findOne = (q) => {
    const hit = stores.content.find((i) => i.contentId === q.contentId);
    return makeQuery(hit ? makeDoc(hit, stores.content, (a, b) => a.contentId === b.contentId) : null);
  };
  ContentItem.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() }, stores.content, (a, b) => a.contentId === b.contentId);
    await doc.save();
    return doc;
  };
  ContentItem.countDocuments = async () => stores.content.length;

  ContentVersion.find = (q) => makeQuery(stores.versions.filter((v) => v.resourceType === q.resourceType && v.resourceId === q.resourceId));
  ContentVersion.create = async (data) => {
    stores.versions.push({ ...data, _id: new mongoose.Types.ObjectId() });
    return data;
  };

  CatalogProduct.find = () => makeQuery(stores.products);
  CatalogProduct.findOne = (q) => makeQuery(stores.products.find((p) => p.productId === q.productId) || null);
  CatalogProduct.create = async (data) => {
    const doc = { ...data, _id: new mongoose.Types.ObjectId() };
    stores.products.push(doc);
    return doc;
  };
  CatalogProduct.countDocuments = async () => stores.products.length;

  IngredientRecord.find = () => makeQuery(stores.ingredients);
  IngredientRecord.findOne = (q) => makeQuery(stores.ingredients.find((i) => i.id === q.id) || null);
  IngredientRecord.create = async (data) => {
    const doc = { ...data, _id: new mongoose.Types.ObjectId() };
    stores.ingredients.push(doc);
    return doc;
  };

  PlatformSetting.findOne = () => makeQuery(stores.settings[0] || null);
  PlatformSetting.findOneAndUpdate = async (_q, u) => {
    stores.settings[0] = { ...(stores.settings[0] || {}), ...(u.$set || {}) };
    return stores.settings[0];
  };

  AuditLog.find = (q) => makeQuery(stores.audits.filter((a) => !q?.result || a.result === q.result));
  AuditLog.create = async (data) => {
    const rec = { ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() };
    stores.audits.push(rec);
    return rec;
  };

  const editorToken = signToken(editorAdmin);
  const superToken = signToken(superAdmin);

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Editor Admin creates draft (always starts as draft, strips XSS)
    const created = await requestJson(baseUrl, '/api/admin/cms/content', {
      method: 'POST',
      token: editorToken,
      body: {
        contentId: 'test-guide-1',
        title: '<script>x()</script>Gentle Care',
        summary: 'Short summary',
        body: 'Safe body text',
        publicationStatus: 'published', // ignored server-side!
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.item.publicationStatus, 'draft');
    assert.equal(created.data.item.title, 'Gentle Care');

    // Editor Admin WITHOUT publish permission CANNOT publish
    const deniedPub = await requestJson(baseUrl, '/api/admin/cms/content/test-guide-1/status', {
      method: 'POST',
      token: editorToken,
      body: { publicationStatus: 'published' },
    });
    assert.equal(deniedPub.status, 403);

    // Super-admin CAN publish & version increments
    const okPub = await requestJson(baseUrl, '/api/admin/cms/content/test-guide-1/status', {
      method: 'POST',
      token: superToken,
      body: { publicationStatus: 'published' },
    });
    assert.equal(okPub.status, 200);
    assert.equal(okPub.data.item.publicationStatus, 'published');
    assert.equal(stores.versions.length, 2);

    // Editor Admin blocked from analytics, audit, and platform settings
    assert.equal((await requestJson(baseUrl, '/api/admin/cms/analytics', { token: editorToken })).status, 403);
    assert.equal((await requestJson(baseUrl, '/api/admin/cms/audit', { token: editorToken })).status, 403);
    assert.equal((await requestJson(baseUrl, '/api/admin/cms/settings', { token: editorToken })).status, 403);

    // Super-admin analytics & CSV export (audited)
    const anal = await requestJson(baseUrl, '/api/admin/cms/analytics', { token: superToken });
    assert.equal(anal.status, 200);
    assert.equal(anal.data.analytics.users.totalRegistered, 10);
    const csvRes = await requestJson(baseUrl, '/api/admin/cms/analytics/export', { token: superToken });
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.raw.includes('users.totalRegistered,10'));

    // Platform settings reject secret keys
    const badSet = await requestJson(baseUrl, '/api/admin/cms/settings', {
      method: 'PUT',
      token: superToken,
      body: { publicPlatformName: 'Radiant', MONGO_URI: 'secret' },
    });
    assert.equal(badSet.status, 400);

    const okSet = await requestJson(baseUrl, '/api/admin/cms/settings', {
      method: 'PUT',
      token: superToken,
      body: { publicPlatformName: 'RadiantSkincare', requireContentReview: true },
    });
    assert.equal(okSet.status, 200);

    // Achievements list is read-only
    const ach = await requestJson(baseUrl, '/api/admin/cms/achievements', { token: superToken });
    assert.equal(ach.status, 200);
    assert.ok(ach.data.items.length >= 6);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    if (origReadyDesc) Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
    User.findById = originals.userFindById;
    User.countDocuments = originals.userCount;
    ContentItem.find = originals.cFind;
    ContentItem.findOne = originals.cFindOne;
    ContentItem.create = originals.cCreate;
    ContentItem.countDocuments = originals.cCount;
    ContentVersion.find = originals.vFind;
    ContentVersion.create = originals.vCreate;
    CatalogProduct.find = originals.pFind;
    CatalogProduct.findOne = originals.pFindOne;
    CatalogProduct.create = originals.pCreate;
    CatalogProduct.countDocuments = originals.pCount;
    IngredientRecord.find = originals.iFind;
    IngredientRecord.findOne = originals.iFindOne;
    IngredientRecord.create = originals.iCreate;
    PlatformSetting.findOne = originals.sFindOne;
    PlatformSetting.findOneAndUpdate = originals.sUpsert;
    AuditLog.find = originals.aFind;
    AuditLog.create = originals.aCreate;
    TrackedRoutine.countDocuments = originals.trCount;
    RoutineLog.countDocuments = originals.rlCount;
    BeautyJournalEntry.countDocuments = originals.jCount;
    DailyCheckIn.countDocuments = originals.ciCount;
    UserChallengeParticipation.countDocuments = originals.chCount;
    SavedContentItem.countDocuments = originals.scCount;
  }
});
