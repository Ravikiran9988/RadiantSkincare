const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'ingredients_discover_cms_test_secret_32chars';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const ContentItem = require('../models/ContentItem');
const UserContentPreference = require('../models/UserContentPreference');
const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const SkincarePlan = require('../models/SkincarePlan');
const HaircarePlan = require('../models/HaircarePlan');
const SavedContentItem = require('../models/SavedContentItem');
const ReminderPreference = require('../models/ReminderPreference');
const { createApp } = require('../server');

const { INGREDIENT_KB } = require('../services/productIntelligence/ingredientKnowledgeBase');
const {
  COMPATIBILITY_RULES,
  checkIngredientsCompatibility,
} = require('../services/productIntelligence/compatibilityRulesEngine');
const { getPublishedContent, getPublishedContentById } = require('../services/engagement/curatedContentCatalog');
const {
  invalidatePublishedContentCache,
  listPublishedContent,
  getPublishedCollections,
} = require('../services/engagement/contentCatalogService');
const { getDailyTipsPair } = require('../services/engagement/personalizationService');

function signToken(user) {
  return jwt.sign(
    { id: String(user._id), role: user.role || 'user', tokenVersion: user.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app', expiresIn: '1h' }
  );
}

function makeQuery(result) {
  return {
    select: () => makeQuery(result),
    sort: async () => result,
    then: (res, rej) => Promise.resolve(result).then(res, rej),
  };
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
        try { resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null }); }
        catch { resolve({ status: res.statusCode, data: raw }); }
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

test('Expanded 52 compatibility rules reference valid ingredients and flag redundant strong actives', () => {
  assert.equal(COMPATIBILITY_RULES.length, 52);
  const ids = new Set(INGREDIENT_KB.map((i) => i.id));
  for (const rule of COMPATIBILITY_RULES) {
    assert.ok(ids.has(rule.pair[0]), `Unknown ingredient in rule ${rule.id}: ${rule.pair[0]}`);
    assert.ok(ids.has(rule.pair[1]), `Unknown ingredient in rule ${rule.id}: ${rule.pair[1]}`);
  }

  // Verify new haircare rule
  const hairCompat = checkIngredientsCompatibility(['argan oil', 'amodimethicone']);
  assert.equal(hairCompat.valid, true);
  assert.equal(hairCompat.overallSummary, 'Generally compatible');

  // Verify redundant active warning when stacking 2+ exfoliants/strong actives
  const overlap = checkIngredientsCompatibility(['glycolic acid', 'salicylic acid', 'retinol']);
  assert.equal(overlap.valid, true);
  assert.ok(overlap.redundantActiveWarnings.length >= 1);
});

test('Expanded 47 curated Discover entries are unique, draft-safe, deterministic, and linked by collections', async () => {
  const published = getPublishedContent();
  assert.equal(published.length, 47);
  const seen = new Set();
  for (const item of published) {
    assert.ok(!seen.has(item.contentId), `Duplicate contentId: ${item.contentId}`);
    seen.add(item.contentId);
    assert.equal(item.publicationStatus, 'published');
  }
  assert.equal(getPublishedContentById('draft-internal-test'), null);
  assert.equal(getPublishedContentById('review-needed-internal'), null);

  // Deterministic dual Daily Tips
  const p1 = getDailyTipsPair({}, '2027-01-01', published);
  const p2 = getDailyTipsPair({}, '2027-01-01', published);
  assert.equal(p1.skincareTip.contentId, p2.skincareTip.contentId);
  assert.equal(p1.haircareTip.contentId, p2.haircareTip.contentId);
  assert.equal(p1.skincareTip.domain, 'skincare');
  assert.equal(p1.haircareTip.domain, 'haircare');

  // Editorial Collections contain only real published items
  const cols = await getPublishedCollections({ forceRefresh: true });
  assert.ok(cols.length >= 8);
  for (const col of cols) {
    assert.ok(col.itemCount >= 1);
    for (const item of col.items) {
      assert.ok(seen.has(item.contentId), `Collection ${col.collectionId} references unpublished ${item.contentId}`);
    }
  }
});

test('HTTP API: typo suggestions, private ingredient prefs, CMS->Discover sync & tip/helpful interactions', async () => {
  const userA = { _id: randomUUID(), role: 'user', isVerified: true, isSuspended: false, tokenVersion: 0 };
  const tokenA = signToken(userA);
  const cmsItems = [];
  const prefStore = new Map();

  const orig = {
    userFindById: User.findById,
    contentFind: ContentItem.find,
    prefFindOne: UserContentPreference.findOne,
    prefUpsert: UserContentPreference.findOneAndUpdate,
    skinFindOne: SkinProfile.findOne,
    hairFindOne: HairProfile.findOne,
    skinPlanFindOne: SkincarePlan.findOne,
    hairPlanFindOne: HaircarePlan.findOne,
    savedFind: SavedContentItem.find,
    remFindOne: ReminderPreference.findOne,
  };

  User.findById = (id) => makeQuery(String(id) === String(userA._id) ? userA : null);
  ContentItem.find = () => makeQuery(cmsItems);
  SkinProfile.findOne = () => makeQuery(null);
  HairProfile.findOne = () => makeQuery(null);
  SkincarePlan.findOne = () => makeQuery(null);
  HaircarePlan.findOne = () => makeQuery(null);
  SavedContentItem.find = () => makeQuery([]);
  ReminderPreference.findOne = () => makeQuery(null);

  const wrapPref = (uid) => {
    const plain = prefStore.get(String(uid)) || {
      userId: uid,
      interests: [],
      dismissedContentIds: [],
      viewedContentIds: [],
      readContentIds: [],
      completedTipIds: [],
      helpfulVotes: {},
      avoidedIngredients: [],
      preferredIngredients: [],
      irritatingIngredients: [],
      ingredientNotes: {},
    };
    return {
      ...plain,
      toObject() {
        const c = { ...this };
        delete c.save;
        delete c.toObject;
        return c;
      },
      async save() {
        prefStore.set(String(uid), this.toObject());
        return this;
      },
    };
  };

  UserContentPreference.findOne = (q) => makeQuery(prefStore.has(String(q.userId)) ? wrapPref(q.userId) : null);
  UserContentPreference.findOneAndUpdate = async (q, update) => {
    const existing = prefStore.get(String(q.userId)) || { userId: q.userId };
    const next = { ...existing, ...(update.$set || {}) };
    prefStore.set(String(q.userId), next);
    return wrapPref(q.userId);
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Typo-tolerant suggestions
    const sugRes = await requestJson(baseUrl, '/api/product-intelligence/ingredients/suggest?q=niacinamid');
    assert.equal(sugRes.status, 200);
    assert.ok(sugRes.data.suggestions.some((s) => s.id === 'niacinamide'));

    // 2. Private ingredient preferences (401 anon -> 200 auth -> compatibility alert)
    assert.equal((await requestJson(baseUrl, '/api/product-intelligence/ingredient-preferences')).status, 401);
    const savePrefRes = await requestJson(baseUrl, '/api/product-intelligence/ingredient-preferences', {
      method: 'PUT',
      token: tokenA,
      body: {
        avoidedIngredients: ['fragrance'],
        preferredIngredients: ['niacinamide'],
        irritatingIngredients: ['glycolic acid'],
      },
    });
    assert.equal(savePrefRes.status, 200);
    assert.deepEqual(savePrefRes.data.preferences.avoidedIngredients, ['fragrance']);

    const compatRes = await requestJson(baseUrl, '/api/product-intelligence/ingredients/compatibility', {
      method: 'POST',
      token: tokenA,
      body: { ingredients: ['niacinamide', 'glycolic acid'] },
    });
    assert.equal(compatRes.status, 200);
    assert.ok(
      compatRes.data.compatibility.sensitivityAlerts.some((a) => a.toLowerCase().includes('glycolic acid')),
      'Saved irritating ingredient should trigger compatibility sensitivity alert'
    );

    // 3. Ingredient detail exposes relatedContent from Discover
    const detRes = await requestJson(baseUrl, '/api/product-intelligence/ingredients/niacinamide');
    assert.equal(detRes.status, 200);
    assert.ok(Array.isArray(detRes.data.relatedContent) && detRes.data.relatedContent.length >= 1);

    // 4. Canonical CMS -> Discover publishing & archive sync
    cmsItems.push({
      contentId: 'cms-live-test-guide',
      title: 'CMS Live Published Guide',
      summary: 'Published dynamically through Admin CMS.',
      body: 'Full body content synced directly into Discover.',
      domain: 'skincare',
      category: 'Testing',
      contentType: 'article',
      publicationStatus: 'published',
    });
    cmsItems.push({
      contentId: 'tip-sk-gentle-cleanse',
      title: 'Archived Override',
      summary: 'Should disappear from public Discover.',
      body: 'Hidden.',
      domain: 'skincare',
      category: 'Cleansing',
      contentType: 'quick_tip',
      publicationStatus: 'archived',
    });
    invalidatePublishedContentCache();

    const listAfter = await listPublishedContent({ forceRefresh: true });
    assert.ok(listAfter.some((i) => i.contentId === 'cms-live-test-guide'));
    assert.ok(!listAfter.some((i) => i.contentId === 'tip-sk-gentle-cleanse'));

    const colRes = await requestJson(baseUrl, '/api/engagement/collections');
    assert.equal(colRes.status, 200);
    assert.ok(colRes.data.items.length >= 8);

    // 5. Dual Featured Daily Tips + tip completion & helpful vote
    const tipRes = await requestJson(baseUrl, '/api/engagement/daily-tip');
    assert.equal(tipRes.status, 200);
    assert.ok(tipRes.data.skincareTip && tipRes.data.haircareTip);

    const voteRes = await requestJson(baseUrl, '/api/engagement/interactions', {
      method: 'POST',
      token: tokenA,
      body: { contentId: 'cms-live-test-guide', action: 'helpful' },
    });
    assert.equal(voteRes.status, 200);
    assert.equal(voteRes.data.preferences.helpfulVotes['cms-live-test-guide'], 'helpful');

    const doneTipRes = await requestJson(baseUrl, '/api/engagement/interactions', {
      method: 'POST',
      token: tokenA,
      body: { contentId: tipRes.data.skincareTip.contentId, action: 'complete_tip' },
    });
    assert.equal(doneTipRes.status, 200);
    assert.ok(doneTipRes.data.preferences.completedTipIds.includes(tipRes.data.skincareTip.contentId));
  } finally {
    invalidatePublishedContentCache();
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    User.findById = orig.userFindById;
    ContentItem.find = orig.contentFind;
    UserContentPreference.findOne = orig.prefFindOne;
    UserContentPreference.findOneAndUpdate = orig.prefUpsert;
    SkinProfile.findOne = orig.skinFindOne;
    HairProfile.findOne = orig.hairFindOne;
    SkincarePlan.findOne = orig.skinPlanFindOne;
    HaircarePlan.findOne = orig.hairPlanFindOne;
    SavedContentItem.find = orig.savedFind;
    ReminderPreference.findOne = orig.remFindOne;
  }
});
