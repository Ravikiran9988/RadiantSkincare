const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'task04b_haircare_plan_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';
delete process.env.OPENWEATHER_API_KEY;

const User = require('../models/User1');
const HairProfile = require('../models/HairProfile');
const HaircarePlan = require('../models/HaircarePlan');
const { createApp } = require('../server');
const {
  HAIR_BEGINNER_MODULES,
  buildHairUsageGuidance,
} = require('../services/haircarePlan/haircareUsageEducationService');
const { buildHairSeasonalGuidance } = require('../services/haircarePlan/haircareSeasonalService');
const {
  TASK06_HAIR_CONTRACT_VERSION,
  buildWashingSchedule,
  generateHaircarePlan,
  computeHairPlanOutdated,
  buildTask06HairRoutineDraft,
} = require('../services/haircarePlan/haircarePlanService');

function makeQuery(result) {
  return {
    select: async () => result,
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function makePlanDoc(store, record) {
  return {
    ...record,
    toObject() {
      const plain = { ...this };
      delete plain.save;
      delete plain.toObject;
      return plain;
    },
    async save() {
      const idx = store.findIndex((item) => String(item.userId) === String(this.userId));
      const plain = this.toObject();
      if (idx >= 0) store[idx] = plain;
      else store.push(plain);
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

test('Task 04B: Haircare plan generation, wash schedule, weekly outline, usage & weather', async (t) => {
  await t.test('generates simple non-personalized starter plan for missing hair profile', () => {
    const plan = generateHaircarePlan({});
    assert.equal(plan.washDaySteps.length, 2);
    assert.equal(plan.betweenWashSteps.length, 0);
    assert.ok(plan.washDaySteps.every((s) => s.nonPersonalized === true));
    assert.equal(plan.productCatalogAvailable, false);
    assert.equal(plan.runtime.requiresLlm, false);
    assert.ok(plan.warnings.some((w) => w.toLowerCase().includes('incomplete or unknown')));
  });

  await t.test('personalizes wash-day, between-wash, and weekly plan across hair types and porosities', () => {
    const curly = generateHaircarePlan({
      hairProfile: {
        hairType: { value: 'Curly', subcategory: '3B', origin: 'self_reported' },
        porosity: { value: 'High', origin: 'manual_estimated' },
        scalpType: { value: 'Dry', origin: 'self_reported' },
        concerns: [{ value: 'Dryness' }, { value: 'Frizz' }],
      },
      planPreferences: { planComplexity: 'balanced', includeOptionalSteps: true },
    });
    assert.ok(curly.washDaySteps.some((s) => s.category === 'Hair mask'));
    assert.ok(curly.washDaySteps.some((s) => s.category === 'Leave-in conditioner'));
    assert.ok(curly.weeklySchedule.some((a) => a.activityType === 'Deep Conditioning'));

    const straightMin = generateHaircarePlan({
      hairProfile: {
        hairType: { value: 'Straight', origin: 'self_reported' },
        porosity: { value: 'Low', origin: 'self_reported' },
        scalpType: { value: 'Oily', origin: 'self_reported' },
      },
      planPreferences: { planComplexity: 'minimal' },
    });
    assert.equal(straightMin.washDaySteps.length, 2);
    assert.equal(straightMin.betweenWashSteps.length, 0);
    assert.ok(!straightMin.washDaySteps.some((s) => s.category === 'Curl-care products'));
  });

  await t.test('respects flexible wash frequency preferences and activity level', () => {
    const oily = buildWashingSchedule({ scalpType: { value: 'Oily' }, hairType: { value: 'Straight' } });
    assert.match(oily.suggestedRange, /Daily to every 2 days/i);

    const coily = buildWashingSchedule({ scalpType: { value: 'Balanced' }, hairType: { value: 'Coily' } });
    assert.match(coily.suggestedRange, /7–10 days/i);

    const custom = buildWashingSchedule(
      { scalpType: { value: 'Oily' }, hairType: { value: 'Straight' } },
      { washFrequencyPreference: '2-3 times/week', activityLevel: 'high' }
    );
    assert.equal(custom.effectiveLabel, '2-3 times/week');
  });

  await t.test('honestly distinguishes hair usage guidance from unavailable manufacturer directions', () => {
    const oil = buildHairUsageGuidance('Hair oil', null);
    assert.equal(oil.recommendedAmount, null);
    assert.equal(oil.manufacturerInstructionsAvailable, false);
    assert.match(oil.generalGuidance, /NOT interchangeable/i);
    assert.ok(oil.precautions.some((p) => p.toLowerCase().includes('hair growth')));
    assert.equal(HAIR_BEGINNER_MODULES.length, 15);
  });

  await t.test('uses future product matches when provided and respects exclusions', () => {
    const plan = generateHaircarePlan({
      hairProfile: {
        hairType: { value: 'Curly', origin: 'self_reported' },
        porosity: { value: 'High', origin: 'self_reported' },
        scalpType: { value: 'Balanced', origin: 'self_reported' },
        concerns: [{ value: 'Dryness' }],
        preferences: { knownSensitivities: ['Parfum'] },
      },
      productsOverride: [
        {
          productId: 'H-BAD',
          productName: 'Scented Shampoo',
          category: 'Shampoo',
          hairTypes: ['Curly'],
          concerns: ['Dryness'],
          keyIngredients: ['Parfum'],
        },
        {
          productId: 'H-OK',
          productName: 'Gentle Shampoo',
          category: 'Shampoo',
          hairTypes: ['Curly'],
          concerns: ['Dryness'],
          keyIngredients: ['Glycerin'],
          fragranceFree: true,
        },
      ],
    });
    assert.equal(plan.productCatalogAvailable, true);
    assert.equal(plan.washDaySteps[0].suggestedProductId, 'H-OK');
  });

  await t.test('handles live weather, manual climate, and unavailable fallback honestly', () => {
    const live = buildHairSeasonalGuidance({
      weather: {
        isLiveWeather: true,
        location: 'Mumbai',
        temperatureC: 30,
        humidity: 84,
        condition: 'Rain',
        climateCategory: 'humid',
        updatedAt: '2026-12-19T12:00:00.000Z',
      },
    });
    assert.equal(live.isLiveWeather, true);
    assert.equal(live.key, 'humid');
    assert.equal(live.updatedAt, '2026-12-19T12:00:00.000Z');

    const manual = buildHairSeasonalGuidance({ manualClimate: 'dry' });
    assert.equal(manual.isLiveWeather, false);
    assert.equal(manual.temperatureC, null);
    assert.equal(manual.source, 'manual_selection');

    const fallback = buildHairSeasonalGuidance({});
    assert.equal(fallback.source, 'general_fallback');
    assert.equal(fallback.location, null);
    assert.equal(fallback.humidity, null);
  });

  await t.test('detects outdated haircare plan drift and builds Task 06 draft contract', () => {
    const saved = {
      _id: 'hp-1',
      version: 3,
      generatedAt: '2026-12-19T12:00:00.000Z',
      profileSnapshot: { hairType: 'Wavy', porosity: 'Low', scalpType: 'Oily', concerns: ['Frizz'], latestAssessmentId: 'old' },
      washDaySteps: [{ stepId: 'wd-1', group: 'wash_day', category: 'Shampoo', stepName: 'Cleanse', isCore: true, isOptional: false, frequency: 'Weekly', usageGuidance: { generalGuidance: 'Gentle wash' }, precautions: [] }],
      betweenWashSteps: [],
      weeklySchedule: [],
    };
    const drift = computeHairPlanOutdated(saved, {
      hairType: { value: 'Curly' },
      porosity: { value: 'High' },
      scalpType: { value: 'Oily' },
      concerns: [{ value: 'Frizz' }, { value: 'Dryness' }],
      assessmentHistory: [{ assessmentId: 'new' }],
    });
    assert.equal(drift.isOutdated, true);
    assert.equal(drift.reasons.length, 4);

    const draft = buildTask06HairRoutineDraft(saved);
    assert.equal(draft.contractVersion, TASK06_HAIR_CONTRACT_VERSION);
    assert.equal(draft.sourceDomain, 'haircare');
    assert.equal(draft.trackingCreated, false);
    assert.equal(draft.steps[0].trackingState, 'not_started');
    assert.equal(draft.steps[0].isRequired, true);
  });
});

test('Task 04B: HaircarePlan HTTP API lifecycle, auth, isolation & exclusions', async (t) => {
  const userA = { _id: new mongoose.Types.ObjectId(), email: 'hp-a@example.com', username: 'HP A', role: 'user', isVerified: true, isSuspended: false, tokenVersion: 0 };
  const userB = { _id: new mongoose.Types.ObjectId(), email: 'hp-b@example.com', username: 'HP B', role: 'user', isVerified: true, isSuspended: false, tokenVersion: 0 };
  const profiles = [
    { userId: userA._id, hairType: { value: 'Straight', origin: 'self_reported' }, porosity: { value: 'Low', origin: 'self_reported' }, scalpType: { value: 'Oily', origin: 'self_reported' }, concerns: [], preferences: { goals: [] }, assessmentHistory: [] },
    { userId: userB._id, hairType: { value: 'Coily', origin: 'self_reported' }, porosity: { value: 'High', origin: 'self_reported' }, scalpType: { value: 'Dry', origin: 'self_reported' }, concerns: [{ value: 'Dryness' }], preferences: { goals: [] }, assessmentHistory: [] },
  ];
  const plans = [];

  const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  const origUserFindById = User.findById;
  const origHairFindOne = HairProfile.findOne;
  const origPlanFindOne = HaircarePlan.findOne;
  const origPlanUpsert = HaircarePlan.findOneAndUpdate;

  Object.defineProperty(mongoose.connection, 'readyState', { configurable: true, get: () => 1 });
  User.findById = (id) => makeQuery([userA, userB].find((u) => String(u._id) === String(id)) || null);
  HairProfile.findOne = (q) => makeQuery(profiles.find((p) => String(p.userId) === String(q?.userId)) || null);
  HaircarePlan.findOne = (q) => {
    const found = plans.find((p) => String(p.userId) === String(q?.userId)) || null;
    return makeQuery(found ? makePlanDoc(plans, found) : null);
  };
  HaircarePlan.findOneAndUpdate = async (q, update) => {
    const data = update.$set || update;
    const idx = plans.findIndex((p) => String(p.userId) === String(q.userId));
    const record = { _id: idx >= 0 ? plans[idx]._id : new mongoose.Types.ObjectId(), ...data };
    if (idx >= 0) plans[idx] = record;
    else plans.push(record);
    return makePlanDoc(plans, record);
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const tokenA = signToken(userA);
  const tokenB = signToken(userB);

  try {
    await t.test('requires auth (401)', async () => {
      assert.equal((await requestJson(baseUrl, '/api/haircare-plan')).status, 401);
      assert.equal((await requestJson(baseUrl, '/api/haircare-plan/routine-draft')).status, 401);
    });

    await t.test('generates, saves with version history, isolates users, and blocks Curl-care on Straight hair', async () => {
      const initial = await requestJson(baseUrl, '/api/haircare-plan', { token: tokenA });
      assert.equal(initial.status, 200);
      assert.equal(initial.data.hasSavedPlan, false);
      assert.equal(initial.data.plan.profileSnapshot.hairType, 'Straight');

      const v1 = await requestJson(baseUrl, '/api/haircare-plan/generate', {
        method: 'POST',
        token: tokenA,
        body: { save: true, preferences: { planComplexity: 'balanced', washFrequencyPreference: 'Every other day' } },
      });
      assert.equal(v1.status, 200);
      assert.equal(v1.data.plan.version, 1);

      const pref = await requestJson(baseUrl, '/api/haircare-plan/preferences', {
        method: 'PATCH',
        token: tokenA,
        body: { climatePreference: 'humid' },
      });
      assert.equal(pref.status, 200);

      const v2 = await requestJson(baseUrl, '/api/haircare-plan/generate', {
        method: 'POST',
        token: tokenA,
        body: { save: true },
      });
      assert.equal(v2.data.plan.version, 2);
      assert.equal(v2.data.plan.history.length, 1);

      // Blocked exclusion: Curl-care on Straight hair
      const blocked = await requestJson(baseUrl, '/api/haircare-plan/steps', {
        method: 'POST',
        token: tokenA,
        body: { target: 'wash_day', category: 'Curl-care products', stepName: 'Curl Cream' },
      });
      assert.equal(blocked.status, 400);

      // Add & delete optional weekly activity
      const wkAdd = await requestJson(baseUrl, '/api/haircare-plan/steps', {
        method: 'POST',
        token: tokenA,
        body: { target: 'weekly', day: 'Friday', activityType: 'Gentle Detangling', title: 'Gentle End Detangling' },
      });
      assert.equal(wkAdd.status, 201);
      const addedWk = wkAdd.data.plan.weeklySchedule.find((a) => a.title === 'Gentle End Detangling');
      assert.ok(addedWk);

      const coreDel = await requestJson(baseUrl, '/api/haircare-plan/steps/wd-shampoo-core', {
        method: 'DELETE',
        token: tokenA,
      });
      assert.equal(coreDel.status, 400);

      const optDel = await requestJson(baseUrl, `/api/haircare-plan/steps/${addedWk.activityId}`, {
        method: 'DELETE',
        token: tokenA,
      });
      assert.equal(optDel.status, 200);

      // Cross-user isolation
      const bView = await requestJson(baseUrl, `/api/haircare-plan?userId=${userA._id}`, { token: tokenB });
      assert.equal(bView.status, 200);
      assert.equal(bView.data.hasSavedPlan, false);
      assert.equal(bView.data.plan.profileSnapshot.hairType, 'Coily');

      // Task 06 draft & education endpoints
      const draft = await requestJson(baseUrl, '/api/haircare-plan/routine-draft', { token: tokenA });
      assert.equal(draft.status, 200);
      assert.equal(draft.data.routineDraft.contractVersion, TASK06_HAIR_CONTRACT_VERSION);

      const edu = await requestJson(baseUrl, '/api/haircare-plan/education', { token: tokenA });
      assert.equal(edu.status, 200);
      assert.equal(edu.data.modules.length, 15);
    });
  } finally {
    server.close();
    if (origReadyDesc) Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
    User.findById = origUserFindById;
    HairProfile.findOne = origHairFindOne;
    HaircarePlan.findOne = origPlanFindOne;
    HaircarePlan.findOneAndUpdate = origPlanUpsert;
  }
});
