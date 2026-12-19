const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'task06_routine_management_test_secret_at_least_32_chars';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const TrackedRoutine = require('../models/TrackedRoutine');
const RoutineLog = require('../models/RoutineLog');
const ShelfProduct = require('../models/ShelfProduct');
const PatchTestRecord = require('../models/PatchTestRecord');
const ReminderPreference = require('../models/ReminderPreference');
const InAppNotification = require('../models/InAppNotification');
const SkincarePlan = require('../models/SkincarePlan');
const HaircarePlan = require('../models/HaircarePlan');
const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const { createApp } = require('../server');

const {
  isValidTimeZone,
  getLocalDateParts,
  isValidDateKey,
  addDaysToDateKey,
} = require('../services/routineManagement/timezoneUtils');
const {
  EXPIRY_STATUS,
  addMonthsUTC,
  evaluateShelfExpiry,
  buildExpiryOverview,
} = require('../services/routineManagement/expiryService');
const {
  buildRoutineDraftFromSkincareContract,
  buildRoutineDraftFromHaircareContract,
  isRoutineSourceOutdated,
  checkRoutineIntelligence,
  buildScheduleForDate,
  buildCalendarRange,
} = require('../services/routineManagement/routineService');
const { syncDueRemindersForUser } = require('../services/routineManagement/reminderService');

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

test('Task 06: Timezone utilities', () => {
  assert.equal(isValidTimeZone('UTC'), true);
  assert.equal(isValidTimeZone('Asia/Kolkata'), true);
  assert.equal(isValidTimeZone('America/New_York'), true);
  assert.equal(isValidTimeZone('Invalid/Nowhere'), false);

  const instant = new Date('2026-12-19T22:30:00Z');
  const ny = getLocalDateParts(instant, 'America/New_York');
  const ist = getLocalDateParts(instant, 'Asia/Kolkata');
  assert.equal(ny.dateKey, '2026-12-19');
  assert.equal(ist.dateKey, '2026-12-20'); // Next day in IST!

  assert.equal(isValidDateKey('2026-02-28'), true);
  assert.equal(isValidDateKey('2026-02-30'), false);
  assert.equal(addDaysToDateKey('2026-12-30', 3), '2027-01-02');
});

test('Task 06: Expiry & PAO calculations', () => {
  const now = new Date('2026-06-15T12:00:00Z');

  // Month-end clamping: Jan 31 + 1M -> Feb 28 (non-leap year 2026)
  assert.equal(addMonthsUTC(new Date('2026-01-31T00:00:00Z'), 1).toISOString().slice(0, 10), '2026-02-28');

  assert.equal(evaluateShelfExpiry({}, { now }).status, EXPIRY_STATUS.NO_INFO);
  assert.equal(evaluateShelfExpiry({ paoMonths: 12 }, { now }).status, EXPIRY_STATUS.NOT_OPENED);
  assert.equal(
    evaluateShelfExpiry({ expiryDate: '2027-06-01' }, { now, leadDays: 30 }).status,
    EXPIRY_STATUS.WITHIN_PERIOD
  );
  assert.equal(
    evaluateShelfExpiry({ expiryDate: '2026-06-25' }, { now, leadDays: 30 }).status,
    EXPIRY_STATUS.EXPIRING_SOON
  );
  assert.equal(
    evaluateShelfExpiry({ expiryDate: '2026-06-01' }, { now }).status,
    EXPIRY_STATUS.PAST_PRINTED
  );
  const paoPast = evaluateShelfExpiry({ openedDate: '2025-01-01', paoMonths: 12 }, { now });
  assert.equal(paoPast.status, EXPIRY_STATUS.PAST_PAO);
  assert.equal(paoPast.isEstimatedPao, true);

  const overview = buildExpiryOverview([
    { _id: '1', name: 'Expired Cream', status: 'using', expiryDate: '2026-01-01' },
    { _id: '2', name: 'Soon Serum', status: 'using', expiryDate: '2026-06-20' },
    { _id: '3', name: 'Archived Old', status: 'archived', expiryDate: '2020-01-01' },
  ], { now, leadDays: 30 });
  assert.equal(overview.counts.pastPrintedExpiry, 1);
  assert.equal(overview.counts.expiringSoon, 1);
  assert.equal(overview.counts.noExpiryInfo, 0);
});

test('Task 06: Plan conversion, outdated detection, calendar & Task 05 intelligence check', async () => {
  const skinDraft = buildRoutineDraftFromSkincareContract({
    contractVersion: 'skincare-plan-to-routine-v1',
    sourcePlanId: 'plan-sk-1',
    sourcePlanVersion: 2,
    steps: [
      { sourceStepId: 'am-1', timeOfDay: 'AM', order: 1, category: 'Cleanser', stepTitle: 'Gentle Cleanser', isCore: true, isOptional: false },
      { sourceStepId: 'pm-1', timeOfDay: 'PM', order: 1, category: 'Moisturizer', stepTitle: 'Night Cream', isCore: true, isOptional: false },
    ],
  }, { timeFilter: 'AM' });
  assert.equal(skinDraft.type, 'skincare');
  assert.equal(skinDraft.sourcePlanVersion, 2);
  assert.equal(skinDraft.steps.length, 1);

  const hairDraft = buildRoutineDraftFromHaircareContract({
    contractVersion: 'haircare-plan-to-routine-v1',
    sourcePlanId: 'plan-hr-1',
    sourcePlanVersion: 1,
    steps: [
      { stepId: 'wd-1', group: 'wash_day', category: 'Shampoo', stepTitle: 'Wash Scalp', isRequired: true, isOptional: false },
    ],
    weeklySuggestedActivities: [{ day: 'Sunday', activityType: 'wash_day' }],
  }, { groupFilter: 'wash_day' });
  assert.equal(hairDraft.type, 'haircare');
  assert.deepEqual(hairDraft.scheduledDays, ['Sun']);

  assert.equal(
    isRoutineSourceOutdated({ sourcePlanType: 'skincare', sourcePlanVersion: 1 }, { skincarePlan: { version: 3 } }),
    true
  );
  assert.equal(
    isRoutineSourceOutdated({ sourcePlanType: 'skincare', sourcePlanVersion: 3 }, { skincarePlan: { version: 3 } }),
    false
  );

  // Schedule & completion percentage
  const routines = [
    {
      _id: 'r1',
      name: 'Morning Care',
      type: 'skincare',
      status: 'active',
      scheduledDays: ['Mon', 'Tue'],
      timeOfDay: 'AM',
      preferredTime: '08:00',
      steps: [{ stepId: 's1', order: 1, title: 'Cleanse' }, { stepId: 's2', order: 2, title: 'SPF' }],
    },
    {
      _id: 'r2',
      name: 'Paused Mask',
      type: 'haircare',
      status: 'paused',
      scheduledDays: ['Mon'],
      timeOfDay: 'wash_day',
      preferredTime: '18:00',
      steps: [{ stepId: 'h1', order: 1, title: 'Mask' }],
    },
  ];
  const logs = [{ routineId: 'r1', stepId: 's1', dateKey: '2026-12-21', status: 'completed' }];
  const day = buildScheduleForDate(routines, logs, '2026-12-21', 'UTC'); // Monday
  assert.equal(day.weekday, 'Mon');
  assert.equal(day.summary.totalSteps, 2);
  assert.equal(day.summary.completedSteps, 1);
  assert.equal(day.summary.completionPct, 50);
  assert.equal(day.pausedRoutines.length, 1);

  const cal = buildCalendarRange(routines, logs, '2026-12-21', '2026-12-22', 'UTC');
  assert.equal(cal.length, 2);

  // Task 05 intelligence reuse on a real catalog item
  const intel = await checkRoutineIntelligence(
    [{ stepId: 's1', title: 'Cleanser', productId: 'PROD001' }],
    { userExclusions: [] }
  );
  assert.ok(typeof intel.compatibilitySummary === 'string');
});

test('Task 06: Idempotent reminder sync', async () => {
  const notifStore = [];
  const origFindOne = InAppNotification.findOne;
  const origCreate = InAppNotification.create;
  InAppNotification.findOne = (q) => makeQuery(
    notifStore.find((n) => String(n.userId) === String(q.userId) && n.dedupeKey === q.dedupeKey) || null
  );
  InAppNotification.create = async (data) => {
    const rec = { ...data, _id: new mongoose.Types.ObjectId() };
    notifStore.push(rec);
    return rec;
  };

  try {
    const userId = new mongoose.Types.ObjectId();
    const now = new Date('2026-12-21T10:00:00Z'); // Monday 10:00 UTC
    const pref = { timezone: 'UTC', globalPaused: false, expiryLeadDays: 30, categorySettings: {} };
    const routines = [
      { _id: new mongoose.Types.ObjectId(), name: 'AM Routine', type: 'skincare', timeOfDay: 'AM', status: 'active', scheduledDays: ['Mon'], preferredTime: '08:00', steps: [{ stepId: 'a' }] },
      { _id: new mongoose.Types.ObjectId(), name: 'Paused', type: 'skincare', timeOfDay: 'PM', status: 'paused', scheduledDays: ['Mon'], preferredTime: '07:00', steps: [{ stepId: 'b' }] },
    ];
    const shelfItems = [{ _id: new mongoose.Types.ObjectId(), name: 'Expiring Serum', status: 'using', expiryDate: '2026-12-25' }];
    const patchTests = [{ _id: new mongoose.Types.ObjectId(), productName: 'New Oil', status: 'in_progress', followUpAt: '2026-12-20T00:00:00Z' }];

    const first = await syncDueRemindersForUser({ userId, pref, routines, shelfItems, patchTests, now });
    assert.equal(first.createdCount, 3); // 1 active routine + 1 expiry + 1 patch test (paused skipped)

    const second = await syncDueRemindersForUser({ userId, pref, routines, shelfItems, patchTests, now });
    assert.equal(second.createdCount, 0); // Strictly idempotent!

    const pausedRes = await syncDueRemindersForUser({ userId, pref: { ...pref, globalPaused: true }, routines, shelfItems, patchTests, now });
    assert.equal(pausedRes.createdCount, 0);
    assert.equal(pausedRes.skippedReason, 'global_paused');
  } finally {
    InAppNotification.findOne = origFindOne;
    InAppNotification.create = origCreate;
  }
});

test('Task 06: HTTP API auth, ownership isolation, shelf, logs, patch tests & reminders', async () => {
  const userA = { _id: new mongoose.Types.ObjectId(), role: 'user', tokenVersion: 0, isVerified: true, isSuspended: false };
  const userB = { _id: new mongoose.Types.ObjectId(), role: 'user', tokenVersion: 0, isVerified: true, isSuspended: false };
  const tokenA = signToken(userA);
  const tokenB = signToken(userB);

  const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true });

  const stores = { routines: [], logs: [], shelf: [], patches: [], prefs: [], notifs: [] };
  const originals = {
    userFindById: User.findById,
    skinPlanFindOne: SkincarePlan.findOne,
    hairPlanFindOne: HaircarePlan.findOne,
    skinProfileFindOne: SkinProfile.findOne,
    hairProfileFindOne: HairProfile.findOne,
    rFind: TrackedRoutine.find,
    rFindOne: TrackedRoutine.findOne,
    rCreate: TrackedRoutine.create,
    rDeleteOne: TrackedRoutine.deleteOne,
    lFind: RoutineLog.find,
    lUpsert: RoutineLog.findOneAndUpdate,
    lDeleteOne: RoutineLog.deleteOne,
    lDeleteMany: RoutineLog.deleteMany,
    sFind: ShelfProduct.find,
    sFindOne: ShelfProduct.findOne,
    sCreate: ShelfProduct.create,
    sDeleteOne: ShelfProduct.deleteOne,
    pFind: PatchTestRecord.find,
    pFindOne: PatchTestRecord.findOne,
    pCreate: PatchTestRecord.create,
    pDeleteOne: PatchTestRecord.deleteOne,
    rpFindOne: ReminderPreference.findOne,
    rpUpsert: ReminderPreference.findOneAndUpdate,
    nFind: InAppNotification.find,
    nFindOne: InAppNotification.findOne,
    nCreate: InAppNotification.create,
  };

  User.findById = (id) => makeQuery([userA, userB].find((u) => String(u._id) === String(id)) || null);
  SkincarePlan.findOne = () => makeQuery(null);
  HaircarePlan.findOne = () => makeQuery(null);
  SkinProfile.findOne = () => makeQuery(null);
  HairProfile.findOne = () => makeQuery(null);

  TrackedRoutine.find = (q) => makeQuery(stores.routines.filter((i) => String(i.userId) === String(q.userId) && (!q.status || i.status === q.status)));
  TrackedRoutine.findOne = (q) => {
    const hit = stores.routines.find((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    return makeQuery(hit ? makeDoc(hit, stores.routines) : null);
  };
  TrackedRoutine.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() }, stores.routines);
    await doc.save();
    return doc;
  };
  TrackedRoutine.deleteOne = async (q) => {
    const idx = stores.routines.findIndex((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    if (idx >= 0) { stores.routines.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  RoutineLog.find = (q) => makeQuery(stores.logs.filter((i) => String(i.userId) === String(q.userId)));
  RoutineLog.findOneAndUpdate = async (q, u) => {
    const idx = stores.logs.findIndex((i) => String(i.userId) === String(q.userId) && String(i.routineId) === String(q.routineId) && i.stepId === q.stepId && i.dateKey === q.dateKey);
    const merged = { ...(idx >= 0 ? stores.logs[idx] : { _id: new mongoose.Types.ObjectId(), ...q }), ...(u.$set || {}) };
    if (idx >= 0) stores.logs[idx] = merged;
    else stores.logs.push(merged);
    return makeDoc(merged, stores.logs);
  };
  RoutineLog.deleteOne = async (q) => {
    const idx = stores.logs.findIndex((i) => String(i.userId) === String(q.userId) && String(i.routineId) === String(q.routineId) && i.stepId === q.stepId && i.dateKey === q.dateKey);
    if (idx >= 0) { stores.logs.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };
  RoutineLog.deleteMany = async () => ({ deletedCount: 0 });

  ShelfProduct.find = (q) => makeQuery(stores.shelf.filter((i) => String(i.userId) === String(q.userId)));
  ShelfProduct.findOne = (q) => {
    const hit = stores.shelf.find((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    return makeQuery(hit ? makeDoc(hit, stores.shelf) : null);
  };
  ShelfProduct.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() }, stores.shelf);
    await doc.save();
    return doc;
  };
  ShelfProduct.deleteOne = async (q) => {
    const idx = stores.shelf.findIndex((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    if (idx >= 0) { stores.shelf.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  PatchTestRecord.find = (q) => makeQuery(stores.patches.filter((i) => String(i.userId) === String(q.userId)));
  PatchTestRecord.findOne = (q) => {
    const hit = stores.patches.find((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    return makeQuery(hit ? makeDoc(hit, stores.patches) : null);
  };
  PatchTestRecord.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId(), createdAt: new Date() }, stores.patches);
    await doc.save();
    return doc;
  };
  PatchTestRecord.deleteOne = async (q) => {
    const idx = stores.patches.findIndex((i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId));
    if (idx >= 0) { stores.patches.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  ReminderPreference.findOne = (q) => makeQuery(stores.prefs.find((p) => String(p.userId) === String(q.userId)) || null);
  ReminderPreference.findOneAndUpdate = async (q, u) => {
    const idx = stores.prefs.findIndex((p) => String(p.userId) === String(q.userId));
    const merged = { ...(idx >= 0 ? stores.prefs[idx] : { _id: new mongoose.Types.ObjectId() }), ...(u.$set || {}) };
    if (idx >= 0) stores.prefs[idx] = merged;
    else stores.prefs.push(merged);
    return makeDoc(merged, stores.prefs);
  };

  InAppNotification.find = (q) => makeQuery(stores.notifs.filter((n) => String(n.userId) === String(q.userId)));
  InAppNotification.findOne = (q) => {
    const hit = stores.notifs.find((n) => String(n.userId) === String(q.userId) && (q.dedupeKey ? n.dedupeKey === q.dedupeKey : String(n._id) === String(q._id)));
    return makeQuery(hit ? makeDoc(hit, stores.notifs) : null);
  };
  InAppNotification.create = async (data) => {
    const doc = makeDoc({ ...data, _id: new mongoose.Types.ObjectId() }, stores.notifs);
    await doc.save();
    return doc;
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Unauthenticated rejected
    assert.equal((await requestJson(baseUrl, '/api/routine-hub/routines')).status, 401);
    assert.equal((await requestJson(baseUrl, '/api/routine-hub/shelf')).status, 401);

    // Invalid timezone rejected
    assert.equal(
      (await requestJson(baseUrl, '/api/routine-hub/reminders/preferences', {
        method: 'PUT',
        token: tokenA,
        body: { timezone: 'Fake/Zone' },
      })).status,
      400
    );

    // Create routine as A
    const created = await requestJson(baseUrl, '/api/routine-hub/routines', {
      method: 'POST',
      token: tokenA,
      body: {
        name: 'Morning Care',
        type: 'skincare',
        timeOfDay: 'AM',
        preferredTime: '00:00',
        steps: [{ title: 'Gentle Cleanser', category: 'Cleanser', productId: 'PROD001' }],
      },
    });
    assert.equal(created.status, 201);
    const routineId = created.data.routine.id;
    const stepId = created.data.routine.steps[0].stepId;

    // Cross-user isolation: User B cannot read or delete A's routine
    assert.equal((await requestJson(baseUrl, `/api/routine-hub/routines/${routineId}`, { token: tokenB })).status, 404);
    assert.equal((await requestJson(baseUrl, `/api/routine-hub/routines/${routineId}`, { method: 'DELETE', token: tokenB })).status, 404);

    // Log step completion & undo
    const logRes = await requestJson(baseUrl, '/api/routine-hub/logs', {
      method: 'POST',
      token: tokenA,
      body: { routineId, stepId, dateKey: '2026-12-20', status: 'completed' },
    });
    assert.equal(logRes.status, 200);
    assert.equal(
      (await requestJson(baseUrl, `/api/routine-hub/logs?routineId=${routineId}&stepId=${stepId}&dateKey=2026-12-20`, { method: 'DELETE', token: tokenA })).status,
      200
    );

    // Shelf custom product (private) & catalog validation
    const badCat = await requestJson(baseUrl, '/api/routine-hub/shelf', {
      method: 'POST',
      token: tokenA,
      body: { sourceType: 'catalog', catalogProductId: 'NOPE-999' },
    });
    assert.equal(badCat.status, 404);

    const shelfA = await requestJson(baseUrl, '/api/routine-hub/shelf', {
      method: 'POST',
      token: tokenA,
      body: { sourceType: 'custom', name: 'Private Balm', domain: 'skincare', paoMonths: 12 },
    });
    assert.equal(shelfA.status, 201);
    assert.equal((await requestJson(baseUrl, '/api/routine-hub/shelf', { token: tokenB })).data.items.length, 0);

    // Patch test + observation
    const pt = await requestJson(baseUrl, '/api/routine-hub/patch-tests', {
      method: 'POST',
      token: tokenA,
      body: { productName: 'Private Balm' },
    });
    assert.equal(pt.status, 201);
    const ptUpd = await requestJson(baseUrl, `/api/routine-hub/patch-tests/${pt.data.record.id}`, {
      method: 'PUT',
      token: tokenA,
      body: { newObservation: { text: 'Mild redness', reactionNoted: true } },
    });
    assert.equal(ptUpd.status, 200);
    assert.equal(ptUpd.data.record.status, 'reaction_reported');
    assert.equal((await requestJson(baseUrl, `/api/routine-hub/patch-tests/${pt.data.record.id}`, { method: 'DELETE', token: tokenB })).status, 404);

    // Notifications sync + idempotency
    const sync1 = await requestJson(baseUrl, '/api/routine-hub/notifications/sync', { method: 'POST', token: tokenA });
    assert.equal(sync1.status, 200);
    assert.ok(sync1.data.createdCount >= 1);
    const sync2 = await requestJson(baseUrl, '/api/routine-hub/notifications/sync', { method: 'POST', token: tokenA });
    assert.equal(sync2.data.createdCount, 0);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
    if (origReadyDesc) Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
    User.findById = originals.userFindById;
    SkincarePlan.findOne = originals.skinPlanFindOne;
    HaircarePlan.findOne = originals.hairPlanFindOne;
    SkinProfile.findOne = originals.skinProfileFindOne;
    HairProfile.findOne = originals.hairProfileFindOne;
    TrackedRoutine.find = originals.rFind;
    TrackedRoutine.findOne = originals.rFindOne;
    TrackedRoutine.create = originals.rCreate;
    TrackedRoutine.deleteOne = originals.rDeleteOne;
    RoutineLog.find = originals.lFind;
    RoutineLog.findOneAndUpdate = originals.lUpsert;
    RoutineLog.deleteOne = originals.lDeleteOne;
    RoutineLog.deleteMany = originals.lDeleteMany;
    ShelfProduct.find = originals.sFind;
    ShelfProduct.findOne = originals.sFindOne;
    ShelfProduct.create = originals.sCreate;
    ShelfProduct.deleteOne = originals.sDeleteOne;
    PatchTestRecord.find = originals.pFind;
    PatchTestRecord.findOne = originals.pFindOne;
    PatchTestRecord.create = originals.pCreate;
    PatchTestRecord.deleteOne = originals.pDeleteOne;
    ReminderPreference.findOne = originals.rpFindOne;
    ReminderPreference.findOneAndUpdate = originals.rpUpsert;
    InAppNotification.find = originals.nFind;
    InAppNotification.findOne = originals.nFindOne;
    InAppNotification.create = originals.nCreate;
  }
});
