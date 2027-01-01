const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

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
const { ALL_PERMISSIONS } = require('../services/admin/permissions');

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
      if (!clean._id) clean._id = randomUUID();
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
    _id: randomUUID(),
    role: 'admin',
    adminPermissions: ['admin.content.view', 'admin.content.create', 'admin.content.update'],
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  };
  const govAdmin = {
    _id: randomUUID(),
    role: 'admin',
    adminPermissions: [...ALL_PERMISSIONS],
    adminPermissionsConfigured: true,
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  };

  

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

  User.findById = (id) => makeQuery([editorAdmin, govAdmin].find((u) => String(u._id) === String(id)) || null);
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
    const doc = makeDoc({ ...data, _id: randomUUID(), createdAt: new Date() }, stores.content, (a, b) => a.contentId === b.contentId);
    await doc.save();
    return doc;
  };
  ContentItem.countDocuments = async () => stores.content.length;

  ContentVersion.find = (q) => makeQuery(stores.versions.filter((v) => v.resourceType === q.resourceType && v.resourceId === q.resourceId));
  ContentVersion.create = async (data) => {
    stores.versions.push({ ...data, _id: randomUUID() });
    return data;
  };

  CatalogProduct.find = () => makeQuery(stores.products);
  CatalogProduct.findOne = (q) => makeQuery(stores.products.find((p) => p.productId === q.productId) || null);
  CatalogProduct.create = async (data) => {
    const doc = { ...data, _id: randomUUID() };
    stores.products.push(doc);
    return doc;
  };
  CatalogProduct.countDocuments = async () => stores.products.length;

  IngredientRecord.find = () => makeQuery(stores.ingredients);
  IngredientRecord.findOne = (q) => makeQuery(stores.ingredients.find((i) => i.id === q.id) || null);
  IngredientRecord.create = async (data) => {
    const doc = { ...data, _id: randomUUID() };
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
    const rec = { ...data, _id: randomUUID(), createdAt: new Date() };
    stores.audits.push(rec);
    return rec;
  };

  const editorToken = signToken(editorAdmin);
  const govToken = signToken(govAdmin);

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

    // Governance Admin CAN publish & version increments
    const okPub = await requestJson(baseUrl, '/api/admin/cms/content/test-guide-1/status', {
      method: 'POST',
      token: govToken,
      body: { publicationStatus: 'published' },
    });
    assert.equal(okPub.status, 200);
    assert.equal(okPub.data.item.publicationStatus, 'published');
    assert.equal(stores.versions.length, 2);

    // Editor Admin blocked from analytics, audit, and platform settings
    assert.equal((await requestJson(baseUrl, '/api/admin/cms/analytics', { token: editorToken })).status, 403);
    assert.equal((await requestJson(baseUrl, '/api/admin/cms/audit', { token: editorToken })).status, 403);
    assert.equal((await requestJson(baseUrl, '/api/admin/cms/settings', { token: editorToken })).status, 403);

    // Governance Admin analytics & CSV export (audited)
    const anal = await requestJson(baseUrl, '/api/admin/cms/analytics', { token: govToken });
    assert.equal(anal.status, 200);
    assert.equal(anal.data.analytics.users.totalRegistered, 10);
    const csvRes = await requestJson(baseUrl, '/api/admin/cms/analytics/export', { token: govToken });
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.raw.includes('users.totalRegistered,10'));

    // Platform settings reject secret keys
    const badSet = await requestJson(baseUrl, '/api/admin/cms/settings', {
      method: 'PUT',
      token: govToken,
      body: { publicPlatformName: 'Radiant', MONGO_URI: 'secret' },
    });
    assert.equal(badSet.status, 400);

    const okSet = await requestJson(baseUrl, '/api/admin/cms/settings', {
      method: 'PUT',
      token: govToken,
      body: { publicPlatformName: 'RadiantSkincare', requireContentReview: true },
    });
    assert.equal(okSet.status, 200);

    // Achievements list is read-only
    const ach = await requestJson(baseUrl, '/api/admin/cms/achievements', { token: govToken });
    assert.equal(ach.status, 200);
    assert.ok(ach.data.items.length >= 6);

    // Ingredient CMS validation: reference lookup, duplicate ID, duplicate INCI, alias collision, invalid URL, broken product ref
    const ingRefRes = await requestJson(baseUrl, '/api/admin/cms/ingredients?includeReference=true&q=niacinamide', { token: govToken });
    assert.equal(ingRefRes.status, 200);
    assert.ok(ingRefRes.data.curatedKbCount >= 231);
    assert.ok(ingRefRes.data.items.some((i) => i.id === 'niacinamide'));

    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/ingredients', {
        method: 'POST',
        token: govToken,
        body: { id: 'niacinamide', name: 'Dup', category: 'Humectant', simpleExplanation: 'Test' },
      })).status,
      409
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/ingredients', {
        method: 'POST',
        token: govToken,
        body: { id: 'new-dup-inci', name: 'Dup INCI', inciName: 'Niacinamide', category: 'Humectant', simpleExplanation: 'Test' },
      })).status,
      409
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/ingredients', {
        method: 'POST',
        token: govToken,
        body: { id: 'new-bad-alias', name: 'Bad Alias', inciName: 'Testicum X', category: 'Humectant', aliases: ['vitamin b3'], simpleExplanation: 'Test' },
      })).status,
      409
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/ingredients', {
        method: 'POST',
        token: govToken,
        body: { id: 'new-bad-url', name: 'Bad URL', inciName: 'Testicum Y', category: 'Humectant', simpleExplanation: 'Test', sources: [{ title: 'Bad', url: 'javascript:alert(1)' }] },
      })).status,
      400
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/ingredients', {
        method: 'POST',
        token: govToken,
        body: { id: 'new-broken-prod', name: 'Broken Prod', inciName: 'Testicum Z', category: 'Humectant', simpleExplanation: 'Test', linkedProductIds: ['NO-SUCH-ID-999'] },
      })).status,
      400
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/ingredients', {
        method: 'POST',
        token: govToken,
        body: {
          id: 'cms-test-ectoin-plus',
          name: 'Test Ectoin Derivative',
          inciName: 'Hydroxyectoin Test',
          category: 'Hydrating ingredients',
          domain: 'both',
          simpleExplanation: 'Test hydrating cosmetic reference.',
          sources: [{ title: 'EU CosIng', url: 'https://ec.europa.eu/growth/tools-databases/cosing/' }],
          linkedProductIds: ['PROD001'],
        },
      })).status,
      201
    );
    // Rejected edits to canonical reference records must not create DB overrides.
    const productCountBeforeInvalidEdit = stores.products.length;
    const invalidProductEdit = await requestJson(baseUrl, '/api/admin/cms/products/PROD001', {
      method: 'PUT',
      token: govToken,
      body: { domain: 'not-a-valid-domain' },
    });
    assert.equal(invalidProductEdit.status, 400);
    assert.equal(stores.products.length, productCountBeforeInvalidEdit);

    const ingredientCountBeforeInvalidEdit = stores.ingredients.length;
    const invalidIngredientEdit = await requestJson(baseUrl, '/api/admin/cms/ingredients/niacinamide', {
      method: 'PUT',
      token: govToken,
      body: { sources: [{ title: 'Unsafe source', url: 'javascript:alert(1)' }] },
    });
    assert.equal(invalidIngredientEdit.status, 400);
    assert.equal(stores.ingredients.length, ingredientCountBeforeInvalidEdit);

    // Editor admin without ingredients permission cannot create
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/ingredients', {
        method: 'POST',
        token: editorToken,
        body: { id: 'denied-ing', name: 'Denied', category: 'Hydrating ingredients', simpleExplanation: 'Test' },
      })).status,
      403
    );

    // Editorial collections expose the curated eight, validate references, and keep publishing governed.
    const collections = await requestJson(baseUrl, '/api/admin/cms/collections', { token: govToken });
    assert.equal(collections.status, 200);
    assert.equal(collections.data.items.length, 8);

    const createdCollection = await requestJson(baseUrl, '/api/admin/cms/collections', {
      method: 'POST',
      token: editorToken,
      body: {
        collectionId: 'cms-test-collection',
        title: 'Test Collection',
        domain: 'skincare',
        contentIds: ['test-guide-1'],
      },
    });
    assert.equal(createdCollection.status, 201, createdCollection.raw);
    assert.equal(createdCollection.data.collection.status, 'draft');

    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/collections', {
        method: 'POST',
        token: editorToken,
        body: { collectionId: 'editor-published', title: 'No Direct Publish', status: 'published' },
      })).status,
      403
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/collections/cms-test-collection', {
        method: 'PUT',
        token: editorToken,
        body: { title: 'Still Draft', status: 'published' },
      })).status,
      403
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/collections', {
        method: 'POST',
        token: govToken,
        body: { collectionId: 'invalid-reference', title: 'Bad Reference', contentIds: ['missing-content-id'] },
      })).status,
      400
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/admin/cms/collections', {
        method: 'POST',
        token: govToken,
        body: { collectionId: 'invalid-domain', title: 'Bad Domain', domain: 'medical' },
      })).status,
      400
    );

    const publishedCollection = await requestJson(baseUrl, '/api/admin/cms/collections/cms-test-collection', {
      method: 'PUT',
      token: govToken,
      body: { status: 'published' },
    });
    assert.equal(publishedCollection.status, 200);
    assert.equal(publishedCollection.data.collection.status, 'published');

    const archivedCollection = await requestJson(baseUrl, '/api/admin/cms/collections/cms-test-collection/archive', {
      method: 'POST',
      token: editorToken,
    });
    assert.equal(archivedCollection.status, 200);
    assert.equal(archivedCollection.data.collection.status, 'archived');

    const previousDatabaseUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      const operations = await requestJson(baseUrl, '/api/admin/cms/operations/overview', { token: govToken });
      assert.equal(operations.status, 200);
      assert.ok(Object.hasOwn(operations.data.database, 'ragIngestionJobsExists'));
      assert.equal(Object.hasOwn(operations.data.database, 'ragIngestionRunsExists'), false);
      assert.equal(operations.data.rag.liveSynced, false);
    } finally {
      if (previousDatabaseUrl === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = previousDatabaseUrl;
    }
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));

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
