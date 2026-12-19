const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'task07b_engagement_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const UserContentPreference = require('../models/UserContentPreference');
const SavedContentItem = require('../models/SavedContentItem');
const UserChallengeParticipation = require('../models/UserChallengeParticipation');
const UserAchievement = require('../models/UserAchievement');
const BeautyJournalEntry = require('../models/BeautyJournalEntry');
const DailyCheckIn = require('../models/DailyCheckIn');
const TrackedRoutine = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const PatchTestRecord = require('../models/PatchTestRecord');
const ReminderPreference = require('../models/ReminderPreference');
const { createApp } = require('../server');

const {
  getPublishedContent,
  getPublishedContentById,
  getIngredientSpotlights,
} = require('../services/engagement/curatedContentCatalog');
const { getPublishedChallenges } = require('../services/engagement/curatedChallenges');
const { evaluateAchievementDefinitions } = require('../services/engagement/achievementRules');
const { getDailyTip, buildPersonalizedFeed } = require('../services/engagement/personalizationService');

function makeQuery(result) {
  return {
    select: async () => result,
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
    { id: String(user._id), role: user.role || 'user', tokenVersion: user.tokenVersion || 0 },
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
        try { resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null }); }
        catch { resolve({ status: res.statusCode, data: raw }); }
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

test('Task 07B: Curated content, unpublished guards & ingredient spotlight reuse', () => {
  const published = getPublishedContent();
  assert.ok(published.length >= 12);
  assert.ok(!published.some((i) => i.publicationStatus !== 'published'));
  assert.equal(getPublishedContentById('draft-internal-test'), null);
  assert.equal(getPublishedContentById('review-needed-internal'), null);

  const spotlights = getIngredientSpotlights({ limit: 8 });
  assert.equal(spotlights.length, 8);
  assert.ok(spotlights.some((s) => s.ingredientId === 'niacinamide'));

  const challenges = getPublishedChallenges();
  assert.ok(challenges.length >= 6);
});

test('Task 07B: Personalization ranking, daily tip & dismissal handling', () => {
  const guestTip = getDailyTip({}, '2026-12-20');
  assert.ok(guestTip);
  assert.equal(guestTip.personalized, false);

  const personalized = buildPersonalizedFeed({
    skinProfile: { skinType: { value: 'Oily' }, concerns: [{ value: 'Oiliness' }] },
    preferences: { climatePreference: 'humid', interests: ['skincare'], dismissedContentIds: ['myth-oily-skip-moisturizer'] },
  });
  assert.equal(personalized.personalized, true);
  assert.ok(!personalized.items.some((i) => i.contentId === 'myth-oily-skip-moisturizer'));
  assert.ok(personalized.items[0].recommendationReason.includes('Oily'));
});

test('Task 07B: Reproducible achievement rules', () => {
  assert.equal(evaluateAchievementDefinitions({}).length, 0);

  const unlocked = evaluateAchievementDefinitions({
    journalEntries: [{ entryType: 'daily_skincare' }],
    routines: [{ _id: 'r1' }],
    routineLogs: [
      { status: 'completed', dateKey: '2026-12-01' },
      { status: 'completed', dateKey: '2026-12-02' },
      { status: 'completed', dateKey: '2026-12-03' },
      { status: 'completed', dateKey: '2026-12-04' },
      { status: 'completed', dateKey: '2026-12-05' },
      { status: 'completed', dateKey: '2026-12-06' },
      { status: 'completed', dateKey: '2026-12-07' },
    ],
    savedContent: [{ itemId: 'tip-sk-sunscreen-habit' }],
    patchTests: [{ _id: 'pt1' }],
    checkIns: [{}, {}, {}, {}, {}],
    participations: [{ challengeId: 'ch-sk-7day-cleanse', status: 'completed' }],
  });

  const ids = unlocked.map((a) => a.achievementId);
  assert.ok(ids.includes('first-skincare-journal'));
  assert.ok(ids.includes('first-tracked-routine'));
  assert.ok(ids.includes('first-week-activity'));
  assert.ok(ids.includes('first-saved-guide'));
  assert.ok(ids.includes('first-patch-test'));
  assert.ok(ids.includes('checkin-consistency'));
  assert.ok(ids.includes('first-completed-challenge'));
});

test('Task 07B: HTTP API guest/auth, unpublished 404, saved content, challenges & achievements', async () => {
  const userA = { _id: new mongoose.Types.ObjectId(), role: 'user', tokenVersion: 0, isVerified: true, isSuspended: false };
  const userB = { _id: new mongoose.Types.ObjectId(), role: 'user', tokenVersion: 0, isVerified: true, isSuspended: false };
  const tokenA = signToken(userA);
  const tokenB = signToken(userB);

  const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });

  const stores = { prefs: [], saved: [], parts: [], achs: [] };
  const originals = {
    userFindById: User.findById,
    skinFindOne: SkinProfile.findOne,
    hairFindOne: HairProfile.findOne,
    remFindOne: ReminderPreference.findOne,
    pFindOne: UserContentPreference.findOne,
    pUpsert: UserContentPreference.findOneAndUpdate,
    sFind: SavedContentItem.find,
    sFindOne: SavedContentItem.findOne,
    sCreate: SavedContentItem.create,
    sDeleteOne: SavedContentItem.deleteOne,
    chFind: UserChallengeParticipation.find,
    chFindOne: UserChallengeParticipation.findOne,
    chCreate: UserChallengeParticipation.create,
    achFind: UserAchievement.find,
    achCreate: UserAchievement.create,
    jFind: BeautyJournalEntry.find,
    ciFind: DailyCheckIn.find,
    rFind: TrackedRoutine.find,
    rlFind: RoutineLog.find,
    ptFind: PatchTestRecord.find,
  };

  User.findById = (id) => makeQuery([userA, userB].find((u) => String(u._id) === String(id)) || null);
  SkinProfile.findOne = () => makeQuery(null);
  HairProfile.findOne = () => makeQuery(null);
  ReminderPreference.findOne = () => makeQuery(null);
  BeautyJournalEntry.find = () => makeQuery([]);
  DailyCheckIn.find = () => makeQuery([]);
  TrackedRoutine.find = () => makeQuery([]);
  RoutineLog.find = () => makeQuery([]);
  PatchTestRecord.find = () => makeQuery([]);

  UserContentPreference.findOne = (q) => {
    const hit = stores.prefs.find((p) => String(p.userId) === String(q.userId));
    return makeQuery(hit ? makeDoc(hit, stores.prefs, (a, b) => String(a.userId) === String(b.userId)) : null);
  };
  UserContentPreference.findOneAndUpdate = async (q, u) => {
    const idx = stores.prefs.findIndex((p) => String(p.userId) === String(q.userId));
    const merged = { ...(idx >= 0 ? stores.prefs[idx] : { _id: new mongoose.Types.ObjectId(), interests: [], dismissedContentIds: [], viewedContentIds: [], readContentIds: [] }), ...(u.$set || {}) };
    if (idx >= 0) stores.prefs[idx] = merged;
    else stores.prefs.push(merged);
    return makeDoc(merged, stores.prefs, (a, b) => String(a.userId) === String(b.userId));
  };

  SavedContentItem.find = (q) => makeQuery(stores.saved.filter((i) => String(i.userId) === String(q.userId)));
  SavedContentItem.findOne = (q) => makeQuery(stores.saved.find((i) => String(i.userId) === String(q.userId) && i.itemType === q.itemType && i.itemId === q.itemId) || null);
  SavedContentItem.create = async (data) => {
    const rec = { ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() };
    stores.saved.push(rec);
    return makeDoc(rec, stores.saved, (a, b) => String(a._id) === String(b._id));
  };
  SavedContentItem.deleteOne = async (q) => {
    const idx = stores.saved.findIndex((i) => String(i.userId) === String(q.userId) && i.itemType === q.itemType && i.itemId === q.itemId);
    if (idx >= 0) { stores.saved.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  UserChallengeParticipation.find = (q) => makeQuery(stores.parts.filter((i) => String(i.userId) === String(q.userId)));
  UserChallengeParticipation.findOne = (q) => {
    const hit = stores.parts.find((i) => String(i.userId) === String(q.userId) && i.challengeId === q.challengeId);
    return makeQuery(hit ? makeDoc(hit, stores.parts, (a, b) => String(a.userId) === String(b.userId) && a.challengeId === b.challengeId) : null);
  };
  UserChallengeParticipation.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId() }, stores.parts, (a, b) => String(a.userId) === String(b.userId) && a.challengeId === b.challengeId);
    await doc.save();
    return doc;
  };

  UserAchievement.find = (q) => makeQuery(stores.achs.filter((i) => String(i.userId) === String(q.userId)));
  UserAchievement.create = async (data) => {
    const rec = { ...data, _id: new mongoose.Types.ObjectId() };
    stores.achs.push(rec);
    return makeDoc(rec, stores.achs, (a, b) => String(a._id) === String(b._id));
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Guest public access & unpublished item protection
    assert.equal((await requestJson(baseUrl, '/api/engagement/content')).status, 200);
    assert.equal((await requestJson(baseUrl, '/api/engagement/content/draft-internal-test')).status, 404);
    assert.equal((await requestJson(baseUrl, '/api/engagement/daily-tip')).status, 200);
    assert.equal((await requestJson(baseUrl, '/api/engagement/ingredient-spotlights')).status, 200);
    assert.equal((await requestJson(baseUrl, '/api/engagement/challenges')).status, 200);

    // Private routes require auth
    assert.equal((await requestJson(baseUrl, '/api/engagement/saved')).status, 401);
    assert.equal((await requestJson(baseUrl, '/api/engagement/achievements')).status, 401);

    // Save content + achievement unlocks idempotently
    const saveRes = await requestJson(baseUrl, '/api/engagement/saved', {
      method: 'POST',
      token: tokenA,
      body: { itemType: 'tip', itemId: 'tip-sk-sunscreen-habit', title: 'Sunscreen', category: 'Sunscreen', domain: 'skincare' },
    });
    assert.equal(saveRes.status, 201);
    assert.equal((await requestJson(baseUrl, '/api/engagement/saved', { token: tokenB })).data.items.length, 0);

    const ach1 = await requestJson(baseUrl, '/api/engagement/achievements', { token: tokenA });
    assert.equal(ach1.status, 200);
    assert.equal(ach1.data.earnedCount, 1);
    const ach2 = await requestJson(baseUrl, '/api/engagement/achievements/evaluate', { method: 'POST', token: tokenA });
    assert.equal(ach2.data.newlyUnlocked.length, 0); // Strictly idempotent

    // Join challenge twice -> no duplicate participation
    const j1 = await requestJson(baseUrl, '/api/engagement/challenges/ch-sk-7day-cleanse/join', { method: 'POST', token: tokenA });
    assert.equal(j1.status, 201);
    const j2 = await requestJson(baseUrl, '/api/engagement/challenges/ch-sk-7day-cleanse/join', { method: 'POST', token: tokenA });
    assert.equal(j2.status, 200);
    assert.equal(j2.data.alreadyJoined, true);

    // Complete challenge -> unlocks first-completed-challenge achievement
    const comp = await requestJson(baseUrl, '/api/engagement/challenges/ch-sk-7day-cleanse/status', {
      method: 'PATCH',
      token: tokenA,
      body: { status: 'completed' },
    });
    assert.equal(comp.status, 200);
    const ach3 = await requestJson(baseUrl, '/api/engagement/achievements', { token: tokenA });
    assert.equal(ach3.data.earnedCount, 2);

    // Dismiss interaction removes item from A's feed only
    const dis = await requestJson(baseUrl, '/api/engagement/interactions', {
      method: 'POST',
      token: tokenA,
      body: { contentId: 'tip-sk-sunscreen-habit', action: 'dismiss' },
    });
    assert.equal(dis.status, 200);
    const feedA = await requestJson(baseUrl, '/api/engagement/feed?limit=30', { token: tokenA });
    assert.ok(!feedA.data.items.some((i) => i.contentId === 'tip-sk-sunscreen-habit'));
    const feedB = await requestJson(baseUrl, '/api/engagement/feed?limit=30', { token: tokenB });
    assert.ok(feedB.data.items.some((i) => i.contentId === 'tip-sk-sunscreen-habit'));
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    if (origReadyDesc) Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
    User.findById = originals.userFindById;
    SkinProfile.findOne = originals.skinFindOne;
    HairProfile.findOne = originals.hairFindOne;
    ReminderPreference.findOne = originals.remFindOne;
    UserContentPreference.findOne = originals.pFindOne;
    UserContentPreference.findOneAndUpdate = originals.pUpsert;
    SavedContentItem.find = originals.sFind;
    SavedContentItem.findOne = originals.sFindOne;
    SavedContentItem.create = originals.sCreate;
    SavedContentItem.deleteOne = originals.sDeleteOne;
    UserChallengeParticipation.find = originals.chFind;
    UserChallengeParticipation.findOne = originals.chFindOne;
    UserChallengeParticipation.create = originals.chCreate;
    UserAchievement.find = originals.achFind;
    UserAchievement.create = originals.achCreate;
    BeautyJournalEntry.find = originals.jFind;
    DailyCheckIn.find = originals.ciFind;
    TrackedRoutine.find = originals.rFind;
    RoutineLog.find = originals.rlFind;
    PatchTestRecord.find = originals.ptFind;
  }
});
