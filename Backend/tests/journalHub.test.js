const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'task07a_journal_hub_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const BeautyJournalEntry = require('../models/BeautyJournalEntry');
const DailyCheckIn = require('../models/DailyCheckIn');
const PersonalGoal = require('../models/PersonalGoal');
const ProductExperience = require('../models/ProductExperience');
const TrackedRoutine = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const SkinAssessment = require('../models/SkinAssessment');
const ReminderPreference = require('../models/ReminderPreference');
const { createApp } = require('../server');
const { buildProgressInsights } = require('../services/journal/progressInsightsService');

function makeQuery(result) {
  return {
    select: async () => result,
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function makeDoc(plain, store) {
  return {
    ...plain,
    toObject() {
      const copy = { ...this };
      delete copy.save;
      delete copy.toObject;
      return copy;
    },
    async save() {
      const idx = store.findIndex((i) => String(i._id) === String(this._id));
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

test('Task 07A: Progress insights service honesty & aggregation', () => {
  const now = new Date('2026-12-20T12:00:00Z');

  // Empty data -> explicitly insufficientData
  const empty = buildProgressInsights({ now, days: 30 });
  assert.equal(empty.insufficientData, true);
  assert.ok(empty.insufficientDataMessage);
  assert.equal(empty.photoJournalStatus.available, false);

  // Populated real records -> accurate descriptive summaries
  const populated = buildProgressInsights({
    now,
    days: 30,
    routines: [{ _id: 'r1', type: 'skincare', timeOfDay: 'AM' }],
    routineLogs: [
      { routineId: 'r1', dateKey: '2026-12-19', status: 'completed' },
      { routineId: 'r1', dateKey: '2026-12-20', status: 'completed' },
    ],
    journalEntries: [
      { entryType: 'daily_skincare', entryDate: '2026-12-19' },
      { entryType: 'daily_haircare', entryDate: '2026-12-20' },
    ],
    checkIns: [
      { type: 'skincare', dateKey: '2026-12-18', dryness: 'moderate' },
      { type: 'skincare', dateKey: '2026-12-20', dryness: 'high' },
    ],
    goals: [{ status: 'completed' }, { status: 'active' }],
    productExperiences: [{ productName: 'Gentle Gel', startedDate: '2026-12-15' }],
  });

  assert.equal(populated.insufficientData, false);
  assert.equal(populated.habits.amDaysLast7, 2);
  assert.equal(populated.habits.totalJournalEntries, 2);
  assert.equal(populated.skincare.checkInCounts.drynessModHigh, 2);
  assert.equal(populated.habits.goals.completed, 1);
  assert.ok(populated.summaries.some((s) => s.text.includes('2 of the last 7 days')));
  assert.ok(populated.summaries.some((s) => s.text.includes('Gentle Gel')));
});

test('Task 07A: Journal Hub HTTP API auth, isolation, check-in dedupe, goals & insights', async () => {
  const userA = { _id: new mongoose.Types.ObjectId(), role: 'user', tokenVersion: 0, isVerified: true, isSuspended: false };
  const userB = { _id: new mongoose.Types.ObjectId(), role: 'user', tokenVersion: 0, isVerified: true, isSuspended: false };
  const tokenA = signToken(userA);
  const tokenB = signToken(userB);

  const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });

  const stores = { entries: [], checkIns: [], goals: [], experiences: [] };
  const originals = {
    userFindById: User.findById,
    eFind: BeautyJournalEntry.find,
    eFindOne: BeautyJournalEntry.findOne,
    eCreate: BeautyJournalEntry.create,
    eDeleteOne: BeautyJournalEntry.deleteOne,
    cFind: DailyCheckIn.find,
    cUpsert: DailyCheckIn.findOneAndUpdate,
    cDeleteOne: DailyCheckIn.deleteOne,
    gFind: PersonalGoal.find,
    gFindOne: PersonalGoal.findOne,
    gCreate: PersonalGoal.create,
    gDeleteOne: PersonalGoal.deleteOne,
    pFind: ProductExperience.find,
    pCreate: ProductExperience.create,
    pDeleteOne: ProductExperience.deleteOne,
    rFind: TrackedRoutine.find,
    lFind: RoutineLog.find,
    aFind: SkinAssessment.find,
    rpFindOne: ReminderPreference.findOne,
  };

  User.findById = (id) => makeQuery([userA, userB].find((u) => String(u._id) === String(id)) || null);
  ReminderPreference.findOne = () => makeQuery(null);
  TrackedRoutine.find = () => makeQuery([]);
  RoutineLog.find = () => makeQuery([]);
  SkinAssessment.find = () => makeQuery([]);

  BeautyJournalEntry.find = (q) => makeQuery(stores.entries.filter((i) => String(i.userId) === String(q.userId)));
  BeautyJournalEntry.findOne = (q) => {
    const hit = stores.entries.find((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    return makeQuery(hit ? makeDoc(hit, stores.entries) : null);
  };
  BeautyJournalEntry.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() }, stores.entries);
    await doc.save();
    return doc;
  };
  BeautyJournalEntry.deleteOne = async (q) => {
    const idx = stores.entries.findIndex((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    if (idx >= 0) { stores.entries.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  DailyCheckIn.find = (q) => makeQuery(stores.checkIns.filter((i) => String(i.userId) === String(q.userId)));
  DailyCheckIn.findOneAndUpdate = async (q, u) => {
    const idx = stores.checkIns.findIndex((i) => String(i.userId) === String(q.userId) && i.type === q.type && i.dateKey === q.dateKey);
    const merged = { ...(idx >= 0 ? stores.checkIns[idx] : { _id: new mongoose.Types.ObjectId(), ...q }), ...(u.$set || {}) };
    if (idx >= 0) stores.checkIns[idx] = merged;
    else stores.checkIns.push(merged);
    return makeDoc(merged, stores.checkIns);
  };
  DailyCheckIn.deleteOne = async (q) => {
    const idx = stores.checkIns.findIndex((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    if (idx >= 0) { stores.checkIns.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  PersonalGoal.find = (q) => makeQuery(stores.goals.filter((i) => String(i.userId) === String(q.userId)));
  PersonalGoal.findOne = (q) => {
    const hit = stores.goals.find((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    return makeQuery(hit ? makeDoc(hit, stores.goals) : null);
  };
  PersonalGoal.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() }, stores.goals);
    await doc.save();
    return doc;
  };
  PersonalGoal.deleteOne = async (q) => {
    const idx = stores.goals.findIndex((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    if (idx >= 0) { stores.goals.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  ProductExperience.find = (q) => makeQuery(stores.experiences.filter((i) => String(i.userId) === String(q.userId)));
  ProductExperience.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() }, stores.experiences);
    await doc.save();
    return doc;
  };
  ProductExperience.deleteOne = async (q) => {
    const idx = stores.experiences.findIndex((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    if (idx >= 0) { stores.experiences.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    assert.equal((await requestJson(baseUrl, '/api/journal-hub/entries')).status, 401);
    assert.equal((await requestJson(baseUrl, '/api/journal-hub/insights')).status, 401);

    // Journal create + cross-user isolation
    const entryA = await requestJson(baseUrl, '/api/journal-hub/entries', {
      method: 'POST',
      token: tokenA,
      body: { title: 'Winter Reflection', entryType: 'daily_skincare', tags: ['Winter', 'Dryness'], notes: 'Skin felt tight' },
    });
    assert.equal(entryA.status, 201);
    assert.equal((await requestJson(baseUrl, '/api/journal-hub/entries', { token: tokenB })).data.items.length, 0);
    assert.equal((await requestJson(baseUrl, `/api/journal-hub/entries/${entryA.data.entry.id}`, { method: 'DELETE', token: tokenB })).status, 404);

    // Check-in upsert prevents duplicate per user+type+dateKey
    await requestJson(baseUrl, '/api/journal-hub/check-ins', {
      method: 'POST',
      token: tokenA,
      body: { type: 'skincare', dateKey: '2026-12-20', dryness: 'mild' },
    });
    await requestJson(baseUrl, '/api/journal-hub/check-ins', {
      method: 'POST',
      token: tokenA,
      body: { type: 'skincare', dateKey: '2026-12-20', dryness: 'high' },
    });
    const listC = await requestJson(baseUrl, '/api/journal-hub/check-ins', { token: tokenA });
    assert.equal(listC.data.items.length, 1);
    assert.equal(listC.data.items[0].dryness, 'high');

    // Goals status update appends history
    const gA = await requestJson(baseUrl, '/api/journal-hub/goals', {
      method: 'POST',
      token: tokenA,
      body: { title: 'Use sunscreen daily', category: 'skincare' },
    });
    assert.equal(gA.status, 201);
    const gUpd = await requestJson(baseUrl, `/api/journal-hub/goals/${gA.data.goal.id}`, {
      method: 'PUT',
      token: tokenA,
      body: { status: 'completed', statusNote: 'Consistent all week' },
    });
    assert.equal(gUpd.status, 200);
    assert.equal(gUpd.data.goal.history.length, 2);

    // Insights endpoint returns honest aggregated data
    const insightsRes = await requestJson(baseUrl, '/api/journal-hub/insights?days=30', { token: tokenA });
    assert.equal(insightsRes.status, 200);
    assert.equal(insightsRes.data.insights.habits.goals.completed, 1);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    if (origReadyDesc) Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
    User.findById = originals.userFindById;
    BeautyJournalEntry.find = originals.eFind;
    BeautyJournalEntry.findOne = originals.eFindOne;
    BeautyJournalEntry.create = originals.eCreate;
    BeautyJournalEntry.deleteOne = originals.eDeleteOne;
    DailyCheckIn.find = originals.cFind;
    DailyCheckIn.findOneAndUpdate = originals.cUpsert;
    DailyCheckIn.deleteOne = originals.cDeleteOne;
    PersonalGoal.find = originals.gFind;
    PersonalGoal.findOne = originals.gFindOne;
    PersonalGoal.create = originals.gCreate;
    PersonalGoal.deleteOne = originals.gDeleteOne;
    ProductExperience.find = originals.pFind;
    ProductExperience.create = originals.pCreate;
    ProductExperience.deleteOne = originals.pDeleteOne;
    TrackedRoutine.find = originals.rFind;
    RoutineLog.find = originals.lFind;
    SkinAssessment.find = originals.aFind;
    ReminderPreference.findOne = originals.rpFindOne;
  }
});
