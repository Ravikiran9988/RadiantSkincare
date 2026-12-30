const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

process.env.JWT_SECRET = 'phase2_consistency_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const SkincarePlan = require('../models/SkincarePlan');
const HaircarePlan = require('../models/HaircarePlan');
const SkinAssessment = require('../models/SkinAssessment');
const TrackedRoutine = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const BeautyJournalEntry = require('../models/BeautyJournalEntry');
const DailyCheckIn = require('../models/DailyCheckIn');
const PersonalGoal = require('../models/PersonalGoal');
const ShelfProduct = require('../models/ShelfProduct');
const SavedProductItem = require('../models/SavedProductItem');
const ContentItem = require('../models/ContentItem');
const ContentVersion = require('../models/ContentVersion');
const CatalogProduct = require('../models/CatalogProduct');
const IngredientRecord = require('../models/IngredientRecord');
const ChallengeDefinition = require('../models/ChallengeDefinition');
const AuditLog = require('../models/AuditLog');

const { ALL_PERMISSIONS } = require('../services/admin/permissions');
const { generateHairRecommendations } = require('../services/haircare/hairRecommendationEngine');
const { generateHaircarePlan } = require('../services/haircarePlan/haircarePlanService');
const { createApp } = require('../server');

function makeQuery(result) {
  return {
    select: () => makeQuery(result),
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function makeDoc(plain, store, matchFn) {
  return {
    ...plain,
    toObject() {
      const copy = { ...this };
      delete copy.save;
      delete copy.toObject;
      return copy;
    },
    async save() {
      const idx = store.findIndex((i) => matchFn(i, this));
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
      res.on('data', (chunk) => {
        raw += chunk;
      });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null });
        } catch {
          resolve({ status: res.statusCode, data: raw });
        }
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

test('Phase 2 Haircare Catalog & Category Aliasing (Engine + Planner)', () => {
  const recs = generateHairRecommendations({
    overrides: {
      hairType: 'Wavy',
      porosity: 'Medium',
      scalpType: 'Oily',
      concerns: ['Frizz', 'Product buildup', 'Oily scalp appearance'],
      goals: ['Frizz control'],
    },
  });
  assert.equal(recs.productCatalogAvailable, true);
  assert.equal(recs.haircareProductCount, 84);
  assert.ok(recs.productRecommendations.some((p) => p.productId.startsWith('HAIR')));

  const plan = generateHaircarePlan({
    hairProfile: {
      hairType: { value: 'Wavy', origin: 'self_reported' },
      porosity: { value: 'Medium', origin: 'self_reported' },
      scalpType: { value: 'Oily', origin: 'self_reported' },
      concerns: [{ value: 'Frizz' }, { value: 'Product buildup' }],
    },
    planPreferences: { planComplexity: 'balanced', includeOptionalSteps: true },
  });
  const serumStep = plan.betweenWashSteps.find((s) => s.category === 'Serum');
  const scalpStep = plan.betweenWashSteps.find((s) => s.category === 'Scalp-care cosmetic products');
  assert.ok(serumStep?.suggestedProductId, 'Serum step should match a Hair serum catalog entry');
  assert.ok(scalpStep?.suggestedProductId, 'Scalp step should match a Cosmetic scalp-care catalog entry');
});

test('Phase 2 Unified Catalog Overlay, Complete CMS Workflows & Unified Dashboard Timeline', async () => {
  const userA = {
    _id: randomUUID(),
    username: 'User A',
    email: 'usera-p2@example.com',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
    analysisHistory: [
      {
        _id: 'ah-1',
        result: 'Balanced skincare baseline',
        skinType: 'Normal',
        date: '2026-12-28T10:00:00.000Z',
      },
    ],
  };
  const userB = {
    _id: randomUUID(),
    username: 'User B',
    email: 'userb-p2@example.com',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
    analysisHistory: [{ _id: 'ah-b', result: 'User B private skin', date: '2026-12-29T10:00:00.000Z' }],
  };
  const adminUser = {
    _id: randomUUID(),
    username: 'CMS Admin',
    email: 'admin-p2@example.com',
    role: 'admin',
    adminPermissions: [...ALL_PERMISSIONS],
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  };
  const limitedAdmin = {
    _id: randomUUID(),
    username: 'View Admin',
    email: 'viewer-p2@example.com',
    role: 'admin',
    adminPermissions: ['admin.content.view'],
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  };

  const stores = {
    products: [],
    ingredients: [],
    content: [],
    versions: [],
    challenges: [],
    audits: [],
    routines: [{ _id: 'rt-1', userId: userA._id, name: 'Morning Basics', routineType: 'skincare' }],
    routineLogs: [
      {
        _id: 'rl-1',
        userId: userA._id,
        routineId: 'rt-1',
        stepName: 'Gentle Cleanser',
        status: 'completed',
        dateKey: '2026-12-29',
        completedAt: '2026-12-29T08:15:00.000Z',
      },
    ],
    journal: [
      {
        _id: 'je-1',
        userId: userA._id,
        title: 'Barrier comfort improved',
        entryType: 'skin_note',
        createdAt: '2026-12-29T12:00:00.000Z',
      },
      {
        _id: 'je-b',
        userId: userB._id,
        title: 'Private B note',
        createdAt: '2026-12-30T01:00:00.000Z',
      },
    ],
    checkIns: [],
    goals: [],
    shelf: [
      {
        _id: 'sh-1',
        userId: userA._id,
        productName: 'Glycerin Barrier Lotion',
        status: 'in_use',
        createdAt: '2026-12-27T09:00:00.000Z',
      },
    ],
    savedProducts: [],
  };

  const orig = {
    uFindById: User.findById,
    spFindOne: SkinProfile.findOne,
    hpFindOne: HairProfile.findOne,
    skpFindOne: SkincarePlan.findOne,
    hrpFindOne: HaircarePlan.findOne,
    saFind: SkinAssessment.find,
    trFind: TrackedRoutine.find,
    rlFind: RoutineLog.find,
    jeFind: BeautyJournalEntry.find,
    ciFind: DailyCheckIn.find,
    pgFind: PersonalGoal.find,
    shFind: ShelfProduct.find,
    svFind: SavedProductItem.find,
    ctFind: ContentItem.find,
    ctFindOne: ContentItem.findOne,
    ctCreate: ContentItem.create,
    cvFind: ContentVersion.find,
    cvFindOne: ContentVersion.findOne,
    cvCreate: ContentVersion.create,
    cpFind: CatalogProduct.find,
    cpFindOne: CatalogProduct.findOne,
    cpCreate: CatalogProduct.create,
    irFind: IngredientRecord.find,
    irFindOne: IngredientRecord.findOne,
    irCreate: IngredientRecord.create,
    chFind: ChallengeDefinition.find,
    chFindOne: ChallengeDefinition.findOne,
    chCreate: ChallengeDefinition.create,
    alCreate: AuditLog.create,
  };

  User.findById = (id) => makeQuery([userA, userB, adminUser, limitedAdmin].find((u) => String(u._id) === String(id)) || null);
  SkinProfile.findOne = () => makeQuery(null);
  HairProfile.findOne = (q) =>
    makeQuery(
      String(q?.userId) === String(userA._id)
        ? {
            _id: 'hp-a',
            userId: userA._id,
            hairType: { value: 'Wavy' },
            assessmentHistory: [{ assessmentId: 'ha-1', hairType: 'Wavy', changeSource: 'manual_assessment', changedAt: '2026-12-29T18:00:00.000Z' }],
          }
        : null
    );
  SkincarePlan.findOne = () => makeQuery(null);
  HaircarePlan.findOne = () => makeQuery(null);
  SkinAssessment.find = () => makeQuery([]);
  TrackedRoutine.find = (q) => makeQuery(stores.routines.filter((r) => String(r.userId) === String(q.userId)));
  RoutineLog.find = (q) => makeQuery(stores.routineLogs.filter((l) => String(l.userId) === String(q.userId)));
  BeautyJournalEntry.find = (q) => makeQuery(stores.journal.filter((j) => String(j.userId) === String(q.userId)));
  DailyCheckIn.find = () => makeQuery(stores.checkIns);
  PersonalGoal.find = () => makeQuery(stores.goals);
  ShelfProduct.find = (q) => makeQuery(stores.shelf.filter((s) => String(s.userId) === String(q.userId)));
  SavedProductItem.find = () => makeQuery(stores.savedProducts);

  ContentItem.find = () => makeQuery(stores.content);
  ContentItem.findOne = (q) => {
    const hit = stores.content.find((i) => i.contentId === q.contentId);
    return makeQuery(hit ? makeDoc(hit, stores.content, (a, b) => a.contentId === b.contentId) : null);
  };
  ContentItem.create = async (d) => {
    const doc = makeDoc({ ...d, _id: randomUUID(), createdAt: new Date() }, stores.content, (a, b) => a.contentId === b.contentId);
    await doc.save();
    return doc;
  };

  ContentVersion.find = (q) =>
    makeQuery(
      stores.versions
        .filter((v) => v.resourceType === q.resourceType && v.resourceId === q.resourceId)
        .sort((a, b) => b.versionNumber - a.versionNumber)
    );
  ContentVersion.findOne = (q) =>
    makeQuery(
      stores.versions.find(
        (v) =>
          v.resourceType === q.resourceType &&
          v.resourceId === q.resourceId &&
          Number(v.versionNumber) === Number(q.versionNumber)
      ) || null
    );
  ContentVersion.create = async (d) => {
    const doc = { ...d, _id: randomUUID(), createdAt: new Date() };
    stores.versions.push(doc);
    return doc;
  };

  CatalogProduct.find = () => makeQuery(stores.products);
  CatalogProduct.findOne = (q) => {
    const hit = stores.products.find((p) => p.productId === q.productId);
    return makeQuery(hit ? makeDoc(hit, stores.products, (a, b) => a.productId === b.productId) : null);
  };
  CatalogProduct.create = async (d) => {
    const doc = makeDoc({ ...d, _id: randomUUID(), createdAt: new Date() }, stores.products, (a, b) => a.productId === b.productId);
    await doc.save();
    return doc;
  };

  IngredientRecord.find = () => makeQuery(stores.ingredients);
  IngredientRecord.findOne = (q) => {
    const hit = stores.ingredients.find((i) => i.id === q.id);
    return makeQuery(hit ? makeDoc(hit, stores.ingredients, (a, b) => a.id === b.id) : null);
  };
  IngredientRecord.create = async (d) => {
    const doc = makeDoc({ ...d, _id: randomUUID(), createdAt: new Date() }, stores.ingredients, (a, b) => a.id === b.id);
    await doc.save();
    return doc;
  };

  ChallengeDefinition.find = () => makeQuery(stores.challenges);
  ChallengeDefinition.findOne = (q) => {
    const hit = stores.challenges.find((c) => c.challengeId === q.challengeId);
    return makeQuery(hit ? makeDoc(hit, stores.challenges, (a, b) => a.challengeId === b.challengeId) : null);
  };
  ChallengeDefinition.create = async (d) => {
    const doc = makeDoc({ ...d, _id: randomUUID(), createdAt: new Date() }, stores.challenges, (a, b) => a.challengeId === b.challengeId);
    await doc.save();
    return doc;
  };
  AuditLog.create = async (d) => {
    const rec = { ...d, _id: randomUUID(), createdAt: new Date() };
    stores.audits.push(rec);
    return rec;
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const userAToken = signToken(userA);
  const adminToken = signToken(adminUser);
  const limitedToken = signToken(limitedAdmin);

  try {
    // 1. Haircare browsing in unified catalog API
    const hairRes = await requestJson(baseUrl, '/api/product-intelligence/products?domain=haircare&limit=60');
    assert.equal(hairRes.status, 200);
    assert.equal(hairRes.data.pagination.total, 84);
    assert.ok(hairRes.data.items.every((p) => p.domain === 'haircare' && p.price === null));

    // 2. CMS Product create -> visible in unified catalog -> edit -> archive hides it
    const pCreate = await requestJson(baseUrl, '/api/admin/cms/products', {
      method: 'POST',
      token: adminToken,
      body: {
        productId: 'CMS-REF-99',
        productName: 'Barrier Ceramide Cream Ref',
        domain: 'skincare',
        category: 'Moisturizer',
        description: 'Non-branded reference moisturizer',
        keyIngredients: ['Ceramides', 'Glycerin'],
      },
    });
    assert.equal(pCreate.status, 201);

    const searchNew = await requestJson(baseUrl, '/api/product-intelligence/products?q=CMS-REF-99');
    const searchByName = await requestJson(baseUrl, '/api/product-intelligence/products?q=Barrier%20Ceramide%20Cream%20Ref');
    assert.equal(searchNew.status, 200);
    assert.ok(searchByName.data.items.some((i) => i.productId === 'CMS-REF-99'));

    const pEdit = await requestJson(baseUrl, '/api/admin/cms/products/CMS-REF-99', {
      method: 'PUT',
      token: adminToken,
      body: {
        productName: 'Updated Barrier Cream Ref',
        subcategory: 'Night Barrier Cream',
        texture: 'Cream',
        usageFrequency: 'Nightly',
        patchTestGuidance: 'Patch test 24h behind ear.',
      },
    });
    assert.equal(pEdit.status, 200);
    assert.equal(pEdit.data.item.productName, 'Updated Barrier Cream Ref');
    assert.equal(pEdit.data.item.texture, 'Cream');

    // Retail verified requires brand & admin.products.publish permission
    const deniedVerify = await requestJson(baseUrl, '/api/admin/cms/products/CMS-REF-99/verify', {
      method: 'POST',
      token: limitedToken,
      body: { verificationStatus: 'formulation_reference', dataSource: 'Internal review' },
    });
    assert.equal(deniedVerify.status, 403);

    const noBrandVerify = await requestJson(baseUrl, '/api/admin/cms/products/CMS-REF-99/verify', {
      method: 'POST',
      token: adminToken,
      body: { verificationStatus: 'verified', dataSource: 'Official brand label' },
    });
    assert.equal(noBrandVerify.status, 400);

    const refVerify = await requestJson(baseUrl, '/api/admin/cms/products/CMS-REF-99/verify', {
      method: 'POST',
      token: adminToken,
      body: {
        verificationStatus: 'formulation_reference',
        dataSource: 'Curated editorial check',
        verificationNote: 'Checked ingredients & non-clinical language.',
      },
    });
    assert.equal(refVerify.status, 200);
    assert.equal(refVerify.data.item.verificationNote, 'Checked ingredients & non-clinical language.');

    const cmsRefSearch = await requestJson(baseUrl, '/api/admin/cms/products?includeReference=true&q=PROD134', {
      token: adminToken,
    });
    assert.equal(cmsRefSearch.status, 200);
    assert.ok(cmsRefSearch.data.referenceItems.some((r) => r.productId === 'PROD134'));

    const pArch = await requestJson(baseUrl, '/api/admin/cms/products/CMS-REF-99/archive', {
      method: 'POST',
      token: adminToken,
      body: { archived: true, reason: 'Retired reference' },
    });
    assert.equal(pArch.status, 200);
    assert.equal(pArch.data.item.archived, true);

    const afterArchive = await requestJson(baseUrl, '/api/product-intelligence/products/CMS-REF-99');
    assert.equal(afterArchive.status, 404);

    // 3. Content edit + version restoration workflow + RBAC enforcement
    await requestJson(baseUrl, '/api/admin/cms/content', {
      method: 'POST',
      token: adminToken,
      body: { contentId: 'guide-restore', title: 'Initial Title v1', summary: 'Sum 1', body: 'Body v1' },
    });
    await requestJson(baseUrl, '/api/admin/cms/content/guide-restore', {
      method: 'PUT',
      token: adminToken,
      body: { title: 'Edited Title v2', body: 'Body v2' },
    });
    const deniedRestore = await requestJson(baseUrl, '/api/admin/cms/versions/content/guide-restore/1/restore', {
      method: 'POST',
      token: limitedToken,
    });
    assert.equal(deniedRestore.status, 403);

    const restored = await requestJson(baseUrl, '/api/admin/cms/versions/content/guide-restore/1/restore', {
      method: 'POST',
      token: adminToken,
    });
    assert.equal(restored.status, 200);
    assert.equal(restored.data.item.title, 'Initial Title v1');

    // 4. Ingredient edit & archive + Challenge CRUD
    const ingCreate = await requestJson(baseUrl, '/api/admin/cms/ingredients', {
      method: 'POST',
      token: adminToken,
      body: { id: 'ectoin-ref', name: 'Ectoin Test Reference', inciName: 'Ectoin Test Derivative', category: 'Humectant', domain: 'both', generalFunction: 'Hydration support' },
    });
    assert.equal(ingCreate.status, 201);
    const ingEdit = await requestJson(baseUrl, '/api/admin/cms/ingredients/ectoin-ref', {
      method: 'PUT',
      token: adminToken,
      body: { generalFunction: 'Cosmetic osmolyte humectant' },
    });
    assert.equal(ingEdit.status, 200);
    const ingArch = await requestJson(baseUrl, '/api/admin/cms/ingredients/ectoin-ref/archive', {
      method: 'POST',
      token: adminToken,
      body: { archived: true },
    });
    assert.equal(ingArch.status, 200);
    assert.equal((await requestJson(baseUrl, '/api/product-intelligence/ingredients/ectoin-ref')).status, 404);

    const chCreate = await requestJson(baseUrl, '/api/admin/cms/challenges', {
      method: 'POST',
      token: adminToken,
      body: { challengeId: 'ch-test-1', title: 'Hydration Check', description: 'Gentle observation week', durationDays: 7 },
    });
    assert.equal(chCreate.status, 201);
    const chStatus = await requestJson(baseUrl, '/api/admin/cms/challenges/ch-test-1/status', {
      method: 'POST',
      token: adminToken,
      body: { publicationStatus: 'published' },
    });
    assert.equal(chStatus.status, 200);
    assert.equal(chStatus.data.item.publicationStatus, 'published');

    // 5. Unified Personal-Care Activity Timeline (auth + owner isolation + multi-module order)
    assert.equal((await requestJson(baseUrl, '/api/dashboard/activity')).status, 401);
    assert.equal((await requestJson(baseUrl, '/api/dashboard/activity?category=invalid', { token: userAToken })).status, 400);

    const timeline = await requestJson(baseUrl, '/api/dashboard/activity?limit=15', { token: userAToken });
    assert.equal(timeline.status, 200);
    assert.ok(timeline.data.counts.skin >= 1);
    assert.ok(timeline.data.counts.hair >= 1);
    assert.ok(timeline.data.counts.routine >= 1);
    assert.ok(timeline.data.counts.journal >= 1);
    assert.ok(timeline.data.counts.products >= 1);
    assert.ok(!timeline.data.items.some((ev) => String(ev.title).includes('Private B note')));
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    User.findById = orig.uFindById;
    SkinProfile.findOne = orig.spFindOne;
    HairProfile.findOne = orig.hpFindOne;
    SkincarePlan.findOne = orig.skpFindOne;
    HaircarePlan.findOne = orig.hrpFindOne;
    SkinAssessment.find = orig.saFind;
    TrackedRoutine.find = orig.trFind;
    RoutineLog.find = orig.rlFind;
    BeautyJournalEntry.find = orig.jeFind;
    DailyCheckIn.find = orig.ciFind;
    PersonalGoal.find = orig.pgFind;
    ShelfProduct.find = orig.shFind;
    SavedProductItem.find = orig.svFind;
    ContentItem.find = orig.ctFind;
    ContentItem.findOne = orig.ctFindOne;
    ContentItem.create = orig.ctCreate;
    ContentVersion.find = orig.cvFind;
    ContentVersion.findOne = orig.cvFindOne;
    ContentVersion.create = orig.cvCreate;
    CatalogProduct.find = orig.cpFind;
    CatalogProduct.findOne = orig.cpFindOne;
    CatalogProduct.create = orig.cpCreate;
    IngredientRecord.find = orig.irFind;
    IngredientRecord.findOne = orig.irFindOne;
    IngredientRecord.create = orig.irCreate;
    ChallengeDefinition.find = orig.chFind;
    ChallengeDefinition.findOne = orig.chFindOne;
    ChallengeDefinition.create = orig.chCreate;
    AuditLog.create = orig.alCreate;
  }
});
