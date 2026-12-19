const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'task03b_skincare_plan_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';
delete process.env.HF_TOKEN;
delete process.env.OPENWEATHER_API_KEY;

const User = require('../models/User1');
const SkinProfile = require('../models/SkinProfile');
const SkinAssessment = require('../models/SkinAssessment');
const SkincarePlan = require('../models/SkincarePlan');
const { createApp } = require('../server');
const { buildClimateGuidance } = require('../routes/weather');
const {
  BEGINNER_EDUCATION_MODULES,
  buildUsageGuidance,
} = require('../services/skincarePlan/usageEducationService');
const { buildSeasonalGuidance } = require('../services/skincarePlan/seasonalGuidanceService');
const {
  TASK06_CONTRACT_VERSION,
  generateSkincarePlan,
  computePlanOutdated,
  buildTask06RoutineDraft,
} = require('../services/skincarePlan/skincarePlanService');
const { getProductById } = require('../services/recommendations/productCatalogService');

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
    {
      algorithm: 'HS256',
      issuer: 'radiant-skincare',
      audience: 'radiant-skincare-app',
      expiresIn: '1h',
    }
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

test('Task 03B: AM/PM generation, personalization, exclusions, usage & seasonal guidance', async (t) => {
  await t.test('generates simple non-personalized starter outline for missing/uncertain profile', async () => {
    const plan = await generateSkincarePlan({});
    assert.equal(plan.amSteps.length, 3);
    assert.equal(plan.pmSteps.length, 2);
    assert.deepEqual(
      plan.amSteps.map((s) => s.category),
      ['Cleanser', 'Moisturizer', 'Sunscreen']
    );
    assert.deepEqual(
      plan.pmSteps.map((s) => s.category),
      ['Cleanser', 'Moisturizer']
    );
    assert.ok(plan.amSteps.every((s) => s.nonPersonalized === true));
    assert.ok(plan.warnings.some((w) => w.toLowerCase().includes('incomplete or uncertain')));
    assert.equal(plan.runtime.requiresLlm, false);
  });

  await t.test('personalizes AM & PM plans by skin type and concerns while respecting minimal complexity', async () => {
    const balanced = await generateSkincarePlan({
      skinProfile: {
        skinType: { value: 'Oily', origin: 'self_reported' },
        concerns: [
          { value: 'Acne & Breakouts', origin: 'self_reported' },
          { value: 'Dullness', origin: 'self_reported' },
        ],
        sensitivity: { value: 'No', origin: 'self_reported' },
      },
      planPreferences: { planComplexity: 'balanced', includeOptionalActives: true },
    });

    assert.ok(balanced.amSteps.length >= 3 && balanced.amSteps.length <= 4);
    assert.ok(balanced.pmSteps.length >= 2 && balanced.pmSteps.length <= 4);
    assert.ok(balanced.amSteps.some((s) => s.isCore && s.category === 'Sunscreen'));
    assert.ok(balanced.amSteps[0].alternatives.length >= 0);
    if (balanced.amSteps[0].alternatives.length > 0) {
      assert.equal(balanced.amSteps[0].alternatives[0].price, null);
      assert.ok(balanced.amSteps[0].alternatives[0].differenceNote.length > 5);
    }

    const minimal = await generateSkincarePlan({
      skinProfile: {
        skinType: { value: 'Oily', origin: 'self_reported' },
        concerns: [
          { value: 'Acne & Breakouts', origin: 'self_reported' },
          { value: 'Dullness', origin: 'self_reported' },
        ],
      },
      planPreferences: { planComplexity: 'minimal', includeOptionalActives: true },
    });
    assert.equal(minimal.amSteps.length, 3);
    assert.equal(minimal.pmSteps.length, 2);
  });

  await t.test('respects ingredient exclusions and budget honesty in generated plans', async () => {
    const plan = await generateSkincarePlan({
      skinProfile: {
        skinType: { value: 'Oily', origin: 'self_reported' },
        concerns: [{ value: 'Acne & Breakouts', origin: 'self_reported' }],
        sensitivity: { value: 'No', origin: 'self_reported' },
      },
      planPreferences: {
        exclusions: ['Salicylic Acid', 'Benzoyl Peroxide'],
        budgetRange: 'budget',
      },
    });

    for (const step of [...plan.amSteps, ...plan.pmSteps]) {
      const ings = (step.selectedKeyIngredients || []).join(' ').toLowerCase();
      assert.ok(!ings.includes('salicylic'));
      assert.ok(!ings.includes('benzoyl peroxide'));
    }
    assert.ok(plan.dataNotices.some((n) => n.toLowerCase().includes('budget')));
  });

  await t.test('distinguishes general usage education from catalog instructions without invented dosages', async () => {
    const prod = await getProductById('PROD001');
    const withCatalog = buildUsageGuidance('Cleanser', prod);
    assert.equal(withCatalog.manufacturerInstructionsAvailable, true);
    assert.equal(withCatalog.recommendedAmount, null);
    assert.match(withCatalog.manufacturerInstructionsNote, /not brand-specific/i);
    assert.equal(withCatalog.generalGuidanceLabel, 'General educational guidance');

    const sunscreenWithoutProduct = buildUsageGuidance('Sunscreen', null);
    assert.equal(sunscreenWithoutProduct.manufacturerInstructionsAvailable, false);
    assert.equal(sunscreenWithoutProduct.recommendedAmount, null);
    assert.ok(sunscreenWithoutProduct.precautions.some((p) => p.toLowerCase().includes('spf')));
    assert.equal(BEGINNER_EDUCATION_MODULES.length, 10);
  });

  await t.test('handles live weather, manual climate, high UV, and unavailable fallback honestly', () => {
    const live = buildSeasonalGuidance({
      weather: {
        isLiveWeather: true,
        source: 'openweathermap',
        location: 'Bengaluru',
        temperatureC: 33,
        humidity: 45,
        uvIndex: null,
        condition: 'Clear',
        climateCategory: 'sunny',
        updatedAt: '2026-12-19T10:00:00.000Z',
      },
    });
    assert.equal(live.isLiveWeather, true);
    assert.equal(live.key, 'hot');
    assert.equal(live.updatedAt, '2026-12-19T10:00:00.000Z');
    assert.equal(live.uvIndex, null);
    assert.ok(live.uvNote);

    const highUv = buildSeasonalGuidance({
      weather: {
        isLiveWeather: true,
        location: 'Test City',
        temperatureC: 27,
        humidity: 50,
        uvIndex: 8,
        condition: 'Clear',
        updatedAt: '2026-12-19T10:00:00.000Z',
      },
    });
    assert.ok(highUv.highUvReminder);

    const manual = buildSeasonalGuidance({ manualClimate: 'cold' });
    assert.equal(manual.isLiveWeather, false);
    assert.equal(manual.source, 'manual_selection');
    assert.equal(manual.temperatureC, null);
    assert.equal(manual.humidity, null);
    assert.equal(manual.uvIndex, null);

    const fallback = buildSeasonalGuidance({});
    assert.equal(fallback.isLiveWeather, false);
    assert.equal(fallback.source, 'general_fallback');
    assert.equal(fallback.location, null);
    assert.equal(fallback.temperatureC, null);

    assert.equal(buildClimateGuidance({ temp: 22, humidity: 25, condition: 'Clouds' }).climateCategory, 'dry');
    assert.equal(buildClimateGuidance({ temp: 24, humidity: 82, condition: 'Rain' }).climateCategory, 'humid');
  });

  await t.test('detects outdated plans after profile/assessment update without deleting history', () => {
    const saved = {
      profileSnapshot: {
        effectiveSkinType: 'Dry',
        effectiveConcerns: ['Dryness'],
        latestAssessmentId: 'old-id',
      },
    };
    const check = computePlanOutdated(
      saved,
      {
        skinType: { value: 'Combination' },
        concerns: [{ value: 'Dryness' }, { value: 'Pores' }],
      },
      { _id: 'new-id' }
    );
    assert.equal(check.isOutdated, true);
    assert.equal(check.reasons.length, 3);
  });

  await t.test('builds clean Task 06 routine-draft contract without creating tracking', () => {
    const draft = buildTask06RoutineDraft({
      _id: 'plan-123',
      version: 2,
      generatedAt: '2026-12-19T12:00:00.000Z',
      amSteps: [{ stepId: 'am-1', timeOfDay: 'AM', order: 1, category: 'Cleanser', stepName: 'Gentle Wash', isCore: true, isOptional: false, suggestedProductId: 'PROD001', suggestedProductName: 'Gentle Hydrating Cleanser', usageGuidance: { frequency: 'Daily' }, cautions: [] }],
      pmSteps: [],
    });
    assert.equal(draft.contractVersion, TASK06_CONTRACT_VERSION);
    assert.equal(draft.trackingCreated, false);
    assert.equal(draft.steps.length, 1);
    assert.equal(draft.steps[0].trackingEnabled, false);
    assert.equal(draft.steps[0].sourcePlanId, 'plan-123');
    assert.equal(draft.steps[0].sourcePlanVersion, 2);
  });
});

test('Task 03B: SkincarePlan API lifecycle, auth, isolation, exclusions & Task 06 contract', async (t) => {
  const userA = {
    _id: new mongoose.Types.ObjectId(),
    email: 'plan-a@example.com',
    username: 'Plan A',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
    preferences: { fragrancePreference: 'no_preference', budgetRange: 'budget', climatePreference: 'humid' },
  };
  const userB = {
    _id: new mongoose.Types.ObjectId(),
    email: 'plan-b@example.com',
    username: 'Plan B',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
    preferences: { fragrancePreference: 'fragrance_free', budgetRange: 'any', climatePreference: 'cold' },
  };

  const profiles = [
    {
      userId: userA._id,
      skinType: { value: 'Dry', origin: 'self_reported' },
      concerns: [{ value: 'Dryness', origin: 'self_reported' }],
      sensitivity: { value: 'No', origin: 'self_reported' },
      climate: { value: 'dry', origin: 'self_reported' },
      updatedAt: new Date(),
    },
    {
      userId: userB._id,
      skinType: { value: 'Oily', origin: 'self_reported' },
      concerns: [{ value: 'Oiliness', origin: 'self_reported' }],
      sensitivity: { value: 'Yes', origin: 'self_reported' },
      climate: { value: 'humid', origin: 'self_reported' },
      updatedAt: new Date(),
    },
  ];
  const plans = [];

  const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  const origUserFindById = User.findById;
  const origProfileFindOne = SkinProfile.findOne;
  const origAssessmentFindOne = SkinAssessment.findOne;
  const origPlanFindOne = SkincarePlan.findOne;
  const origPlanUpsert = SkincarePlan.findOneAndUpdate;

  Object.defineProperty(mongoose.connection, 'readyState', { configurable: true, get: () => 1 });
  User.findById = (id) => makeQuery([userA, userB].find((u) => String(u._id) === String(id)) || null);
  SkinProfile.findOne = (q) => makeQuery(profiles.find((p) => String(p.userId) === String(q?.userId)) || null);
  SkinAssessment.findOne = () => makeQuery(null);
  SkincarePlan.findOne = (q) => {
    const found = plans.find((p) => String(p.userId) === String(q?.userId)) || null;
    return makeQuery(found ? makePlanDoc(plans, found) : null);
  };
  SkincarePlan.findOneAndUpdate = async (q, update) => {
    const data = update.$set || update;
    const idx = plans.findIndex((p) => String(p.userId) === String(q.userId));
    const record = {
      _id: idx >= 0 ? plans[idx]._id : new mongoose.Types.ObjectId(),
      ...data,
    };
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
    await t.test('rejects unauthenticated requests with 401', async () => {
      assert.equal((await requestJson(baseUrl, '/api/skincare-plan')).status, 401);
      assert.equal((await requestJson(baseUrl, '/api/skincare-plan/routine-draft')).status, 401);
    });

    await t.test('returns unsaved preview initially and saves/updates version history', async () => {
      const initial = await requestJson(baseUrl, '/api/skincare-plan', { token: tokenA });
      assert.equal(initial.status, 200);
      assert.equal(initial.data.hasSavedPlan, false);
      assert.equal(initial.data.plan.profileSnapshot.effectiveSkinType, 'Dry');

      const draftMissing = await requestJson(baseUrl, '/api/skincare-plan/routine-draft', { token: tokenA });
      assert.equal(draftMissing.status, 404);

      const saved1 = await requestJson(baseUrl, '/api/skincare-plan/generate', {
        method: 'POST',
        token: tokenA,
        body: { save: true, preferences: { planComplexity: 'balanced', exclusions: ['Salicylic Acid'] } },
      });
      assert.equal(saved1.status, 200);
      assert.equal(saved1.data.saved, true);
      assert.equal(saved1.data.plan.version, 1);

      // Update preferences & regenerate -> version increments and history keeps v1
      const prefRes = await requestJson(baseUrl, '/api/skincare-plan/preferences', {
        method: 'PATCH',
        token: tokenA,
        body: { planComplexity: 'minimal', climatePreference: 'cold' },
      });
      assert.equal(prefRes.status, 200);
      assert.equal(prefRes.data.plan.preferences.planComplexity, 'minimal');

      const saved2 = await requestJson(baseUrl, '/api/skincare-plan/generate', {
        method: 'POST',
        token: tokenA,
        body: { save: true },
      });
      assert.equal(saved2.status, 200);
      assert.equal(saved2.data.plan.version, 2);
      assert.equal(saved2.data.plan.history.length, 1);
      assert.equal(saved2.data.plan.history[0].version, 1);

      // User B does not see User A's saved plan
      const resB = await requestJson(baseUrl, `/api/skincare-plan?userId=${userA._id}`, { token: tokenB });
      assert.equal(resB.status, 200);
      assert.equal(resB.data.hasSavedPlan, false);
      assert.equal(resB.data.plan.profileSnapshot.effectiveSkinType, 'Oily');
    });

    await t.test('blocks excluded products on custom add/save and protects core steps from deletion', async () => {
      // PROD002 has Salicylic Acid (excluded in User A's saved plan) -> rejected 400
      const blockedAdd = await requestJson(baseUrl, '/api/skincare-plan/steps', {
        method: 'POST',
        token: tokenA,
        body: {
          timeOfDay: 'PM',
          category: 'Cleanser',
          stepName: 'Blocked Active Cleanser',
          suggestedProductId: 'PROD002',
        },
      });
      assert.equal(blockedAdd.status, 400);

      // Adding valid optional step succeeds, then deleting it succeeds
      const added = await requestJson(baseUrl, '/api/skincare-plan/steps', {
        method: 'POST',
        token: tokenA,
        body: {
          timeOfDay: 'PM',
          category: 'Essence',
          stepName: 'Hydrating Essence',
        },
      });
      assert.equal(added.status, 201);
      const addedStep = added.data.plan.pmSteps.find((s) => s.stepName === 'Hydrating Essence');
      assert.ok(addedStep);

      const coreDelete = await requestJson(baseUrl, '/api/skincare-plan/steps/am-cleanser-core', {
        method: 'DELETE',
        token: tokenA,
      });
      assert.equal(coreDelete.status, 400);

      const optDelete = await requestJson(baseUrl, `/api/skincare-plan/steps/${addedStep.stepId}`, {
        method: 'DELETE',
        token: tokenA,
      });
      assert.equal(optDelete.status, 200);
    });

    await t.test('annotates missing catalog product references gracefully on retrieval', async () => {
      const idx = plans.findIndex((p) => String(p.userId) === String(userA._id));
      plans[idx].amSteps[0].suggestedProductId = 'REMOVED-999';
      plans[idx].amSteps[0].suggestedProductName = 'Old Discontinued Ref';

      const fetched = await requestJson(baseUrl, '/api/skincare-plan', { token: tokenA });
      assert.equal(fetched.status, 200);
      assert.equal(fetched.data.plan.amSteps[0].selectedProductUnavailable, true);

      const draft = await requestJson(baseUrl, '/api/skincare-plan/routine-draft', { token: tokenA });
      assert.equal(draft.status, 200);
      assert.equal(draft.data.routineDraft.contractVersion, TASK06_CONTRACT_VERSION);
      assert.equal(draft.data.routineDraft.steps[0].productId, null);
    });

    await t.test('weather proxy rejects empty lat/lon params cleanly (503 when key unset)', async () => {
      const wRes = await requestJson(baseUrl, '/api/weather?lat=&lon=', { token: tokenA });
      assert.ok(wRes.status === 400 || wRes.status === 503);
    });

    await t.test('serves 10 beginner education modules', async () => {
      const edu = await requestJson(baseUrl, '/api/skincare-plan/education', { token: tokenA });
      assert.equal(edu.status, 200);
      assert.equal(edu.data.modules.length, 10);
    });
  } finally {
    server.close();
    if (origReadyDesc) Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
    User.findById = origUserFindById;
    SkinProfile.findOne = origProfileFindOne;
    SkinAssessment.findOne = origAssessmentFindOne;
    SkincarePlan.findOne = origPlanFindOne;
    SkincarePlan.findOneAndUpdate = origPlanUpsert;
  }
});
