const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

process.env.JWT_SECRET = 'task04a_hair_intelligence_test_secret_at_least_32_chars';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const HairProfile = require('../models/HairProfile');
const {
  HAIR_TYPES,
  HAIR_SUBCATEGORIES_BY_TYPE,
  HAIR_POROSITIES,
  SCALP_TYPES,
  HAIR_CONCERNS,
} = require('../models/HairProfile');
const { createApp } = require('../server');
const {
  HAIR_CONCERN_RULES,
  SCALP_EDUCATION_TOPICS,
  HAIR_INGREDIENT_GROUPS,
} = require('../services/haircare/hairEducationService');
const { validateHairProfileInput } = require('../services/haircare/hairProfileService');
const { evaluateHairAssessmentAnswers } = require('../services/haircare/hairManualAssessmentService');
const {
  HAIR_SUITABILITY,
  getVerifiedHaircareProducts,
  generateHairRecommendations,
} = require('../services/haircare/hairRecommendationEngine');

function makeQuery(result) {
  return {
    select: async () => result,
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function makeHairDoc(store, record) {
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
      if (!plain._id) plain._id = randomUUID();
      this._id = plain._id;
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

test('Task 04A: Hair types, subcategories, porosity, scalp, concerns & ingredient education', async (t) => {
  await t.test('supports all 4 broad hair types + Unknown and validates subcategories accurately', () => {
    for (const type of HAIR_TYPES) {
      const check = validateHairProfileInput({ hairType: type });
      assert.equal(check.valid, true, `Should accept ${type}`);
      const subs = HAIR_SUBCATEGORIES_BY_TYPE[type] || [];
      for (const code of subs) {
        assert.equal(validateHairProfileInput({ hairType: type, subcategory: code }).valid, true);
      }
    }
    assert.equal(validateHairProfileInput({ hairType: 'Straight', subcategory: '3B' }).valid, false);
    assert.equal(validateHairProfileInput({ hairType: 'Unknown', subcategory: '2A' }).valid, false);
    assert.equal(validateHairProfileInput({ foo: 'bar' }).valid, false);
  });

  await t.test('covers all 14 cosmetic concerns, 8 ingredient groups, and non-diagnostic dandruff topic', () => {
    for (const concern of HAIR_CONCERNS) {
      const rule = HAIR_CONCERN_RULES[concern];
      assert.ok(rule, `Missing concern rule for ${concern}`);
      assert.ok(rule.description.length > 10);
      assert.ok(rule.contributingFactors.length >= 1);
      assert.ok(rule.careGuidance.length >= 1);
      assert.ok(rule.relevantCategories.length >= 1);
      assert.ok(rule.limitations.length >= 1);
    }
    assert.equal(HAIR_INGREDIENT_GROUPS.length, 8);
    const dandruff = SCALP_EDUCATION_TOPICS.find((x) => x.id === 'dandruff-education');
    assert.ok(dandruff && dandruff.isNonDiagnosticNotice === true);
    assert.match(dandruff.details, /does not diagnose dandruff/i);
  });

  await t.test('loads 84 non-branded haircare formulation references and preserves empty-override fallback', () => {
    const hairProducts = getVerifiedHaircareProducts();
    assert.equal(hairProducts.length, 84);
    assert.ok(hairProducts.every((p) => p.verificationStatus === 'formulation_reference' && p.price === null && p.brand === null));

    const res = generateHairRecommendations({ overrides: { hairType: 'Curly', porosity: 'High' } });
    assert.equal(res.productCatalogAvailable, true);
    assert.equal(res.haircareProductCount, 84);
    assert.ok(res.productRecommendations.length > 0);
    assert.equal(res.runtime.independentFromSkinProfile, true);

    const emptyRes = generateHairRecommendations({
      overrides: { hairType: 'Curly', porosity: 'High' },
      productsOverride: [],
    });
    assert.equal(emptyRes.productCatalogAvailable, false);
    assert.equal(emptyRes.haircareProductCount, 0);
    assert.equal(emptyRes.productRecommendations.length, 0);
    assert.ok(emptyRes.notices.some((n) => n.toLowerCase().includes('unavailable')));
  });
});

test('Task 04A: Manual hair assessment logic & conflict handling', async (t) => {
  await t.test('produces clear estimate when observations agree', () => {
    const out = evaluateHairAssessmentAnswers({
      hairPattern: 'curly',
      wettingSpeed: 'fast',
      productResponse: 'absorbs_quickly',
      dryFeelAfterWash: 'dries_fast_dry_again',
      scalpOiliness: 'balanced',
      scalpReaction: 'calm',
      concerns: ['Dryness', 'Frizz'],
      goals: ['Curl/wave definition'],
    });
    assert.equal(out.valid, true);
    assert.equal(out.assessment.certainty, 'clear');
    assert.equal(out.assessment.result.hairType.value, 'Curly');
    assert.equal(out.assessment.result.porosity.value, 'High');
    assert.equal(out.assessment.result.scalpType.value, 'Balanced');
  });

  await t.test('flags conflicts instead of forcing definitive results', () => {
    const conflictOut = evaluateHairAssessmentAnswers({
      hairPattern: 'wavy',
      wettingSpeed: 'slow',
      productResponse: 'absorbs_quickly',
      dryFeelAfterWash: 'dries_fast_dry_again',
      scalpOiliness: 'oily',
      scalpReaction: 'reactive',
      concerns: ['None', 'Frizz'],
    });
    assert.equal(conflictOut.valid, true);
    assert.equal(conflictOut.assessment.certainty, 'uncertain');
    assert.equal(conflictOut.assessment.result.porosity.value, 'Unknown');
    assert.equal(conflictOut.assessment.result.scalpType.value, 'Sensitive');
    assert.deepEqual(conflictOut.assessment.result.concerns, []);
    assert.ok(conflictOut.assessment.result.conflicts.length >= 2);
  });

  await t.test('marks insufficient certainty when answers are mostly unsure', () => {
    const unsure = evaluateHairAssessmentAnswers({
      hairPattern: 'not_sure',
      wettingSpeed: 'not_sure',
      productResponse: 'not_sure',
      dryFeelAfterWash: 'moderate_dry',
      scalpOiliness: 'not_sure',
      scalpReaction: 'not_sure',
      concerns: ['Not sure'],
    });
    assert.equal(unsure.valid, true);
    assert.equal(unsure.assessment.certainty, 'insufficient');
    assert.equal(unsure.assessment.result.hairType.value, 'Unknown');
    assert.equal(unsure.assessment.result.porosity.value, 'Unknown');
  });
});

test('Task 04A: Deterministic hair recommendation rules, exclusions & future product hook', async (t) => {
  await t.test('covers all hair types, porosities, and scalp categories deterministically with no % scores', () => {
    for (const hairType of HAIR_TYPES) {
      for (const porosity of HAIR_POROSITIES) {
        const a = generateHairRecommendations({ overrides: { hairType, porosity, scalpType: 'Balanced' } });
        const b = generateHairRecommendations({ overrides: { hairType, porosity, scalpType: 'Balanced' } });
        assert.deepStrictEqual(a, b);
        for (const rec of a.categoryRecommendations) {
          assert.equal(Object.prototype.hasOwnProperty.call(rec, 'score'), false);
          assert.equal(Object.prototype.hasOwnProperty.call(rec, 'matchPercent'), false);
        }
      }
    }
    for (const scalpType of SCALP_TYPES) {
      const res = generateHairRecommendations({ overrides: { scalpType } });
      assert.equal(res.profileSummary.scalpType, scalpType);
    }

    const straight = generateHairRecommendations({ overrides: { hairType: 'Straight' } });
    const curlCare = straight.categoryRecommendations.find((r) => r.category === 'Curl-care products');
    assert.equal(curlCare.suitability, HAIR_SUITABILITY.NOT_RECOMMENDED);
  });

  await t.test('handles future haircare product entries, exclusions, fragrance-free & missing fields', () => {
    const sampleCatalog = [
      {
        productId: 'HAIR-001',
        productName: 'Sample Gentle Shampoo',
        category: 'Shampoo',
        hairTypes: ['Curly', 'Coily'],
        porosities: ['High', 'Medium'],
        concerns: ['Dryness'],
        keyIngredients: ['Glycerin', 'Panthenol'],
        fragranceFree: true,
      },
      {
        productId: 'HAIR-002',
        productName: 'Sample Scented Oil',
        category: 'Hair oil',
        hairTypes: ['Curly'],
        porosities: ['High'],
        concerns: ['Dryness'],
        keyIngredients: ['Argan Oil', 'Parfum'],
        fragranceFree: null,
      },
      {
        productId: 'HAIR-003',
        productName: 'Sample Incomplete Conditioner',
        category: 'Conditioner',
        hairTypes: [],
        keyIngredients: [],
        fragranceFree: true,
      },
    ];

    const res = generateHairRecommendations({
      overrides: {
        hairType: 'Curly',
        porosity: 'High',
        concerns: ['Dryness'],
        fragrancePreference: 'fragrance_free',
        knownSensitivities: ['Parfum'],
      },
      productsOverride: sampleCatalog,
    });

    assert.equal(res.productCatalogAvailable, true);
    assert.equal(res.productRecommendations.find((p) => p.productId === 'HAIR-001').suitability, HAIR_SUITABILITY.GOOD_MATCH);
    assert.equal(res.productRecommendations.find((p) => p.productId === 'HAIR-003').suitability, HAIR_SUITABILITY.INSUFFICIENT_INFO);
    assert.equal(res.excludedProducts.find((p) => p.productId === 'HAIR-002').suitability, HAIR_SUITABILITY.NOT_RECOMMENDED);
  });
});

test('Task 04A: Haircare HTTP API guest access, auth, ownership isolation & validation', async (t) => {
  const userA = {
    _id: randomUUID(),
    email: 'hair-a@example.com',
    username: 'Hair A',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  };
  const userB = {
    _id: randomUUID(),
    email: 'hair-b@example.com',
    username: 'Hair B',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
  };
  const profiles = [];

  const origUserFindById = User.findById;
  const origHairFindOne = HairProfile.findOne;
  const origSave = HairProfile.prototype.save;

  
  User.findById = (id) => makeQuery([userA, userB].find((u) => String(u._id) === String(id)) || null);
  HairProfile.findOne = (q) => {
    const found = profiles.find((p) => String(p.userId) === String(q?.userId)) || null;
    return makeQuery(found ? makeHairDoc(profiles, found) : null);
  };
  HairProfile.prototype.save = async function saveStub() {
    const plain = this.toObject({ depopulate: true });
    if (!plain._id) plain._id = randomUUID();
    this._id = plain._id;
    const idx = profiles.findIndex((p) => String(p.userId) === String(plain.userId));
    if (idx >= 0) profiles[idx] = plain;
    else profiles.push(plain);
    return this;
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const tokenA = signToken(userA);
  const tokenB = signToken(userB);

  try {
    await t.test('allows public access to education, questionnaire, and catalog-status while requiring auth for assessment preview', async () => {
      assert.equal((await requestJson(baseUrl, '/api/haircare/education')).status, 200);
      assert.equal((await requestJson(baseUrl, '/api/haircare/questionnaire')).status, 200);
      const cat = await requestJson(baseUrl, '/api/haircare/catalog-status');
      assert.equal(cat.status, 200);
      assert.equal(cat.data.productCatalogAvailable, true);
      assert.equal(cat.data.haircareProductCount, 84);

      const previewBody = {
        answers: {
          hairPattern: 'wavy',
          wettingSpeed: 'slow',
          productResponse: 'sits_heavy',
          dryFeelAfterWash: 'slow_dry_holds',
          scalpOiliness: 'oily',
          scalpReaction: 'calm',
          concerns: ['Product buildup'],
        },
      };

      const unauthPreview = await requestJson(baseUrl, '/api/haircare/assessment/preview', {
        method: 'POST',
        body: previewBody,
      });
      assert.equal(unauthPreview.status, 401);

      const preview = await requestJson(baseUrl, '/api/haircare/assessment/preview', {
        method: 'POST',
        token: tokenA,
        body: previewBody,
      });
      assert.equal(preview.status, 200);
      assert.equal(preview.data.saved, false);
      assert.equal(preview.data.guestTrial, undefined);
      assert.equal(profiles.length, 0);
    });

    await t.test('blocks unauthenticated access to private hair endpoints with 401', async () => {
      assert.equal((await requestJson(baseUrl, '/api/haircare/profile')).status, 401);
      assert.equal((await requestJson(baseUrl, '/api/haircare/recommendations')).status, 401);
      assert.equal((await requestJson(baseUrl, '/api/haircare/assessment', { method: 'POST', body: {} })).status, 401);
    });

    await t.test('creates, rejects duplicate POST (409), updates with history, and isolates users', async () => {
      const created = await requestJson(baseUrl, '/api/haircare/profile', {
        method: 'POST',
        token: tokenA,
        body: {
          hairType: 'Wavy',
          subcategory: '2B',
          porosity: 'Low',
          scalpType: 'Oily',
          concerns: ['Frizz', 'Product buildup'],
        },
      });
      assert.equal(created.status, 201);
      assert.equal(created.data.profile.hairType.value, 'Wavy');
      assert.equal(created.data.profile.hairType.subcategory, '2B');

      const dup = await requestJson(baseUrl, '/api/haircare/profile', {
        method: 'POST',
        token: tokenA,
        body: { hairType: 'Curly' },
      });
      assert.equal(dup.status, 409);

      const updated = await requestJson(baseUrl, '/api/haircare/profile', {
        method: 'PUT',
        token: tokenA,
        body: { porosity: 'Medium' },
      });
      assert.equal(updated.status, 200);
      assert.equal(updated.data.profile.history.length, 1);

      const pref = await requestJson(baseUrl, '/api/haircare/preferences', {
        method: 'PATCH',
        token: tokenA,
        body: { fragrancePreference: 'fragrance_free', knownSensitivities: ['Parfum'] },
      });
      assert.equal(pref.status, 200);
      assert.equal(pref.data.profile.preferences.fragrancePreference, 'fragrance_free');

      // User B cannot view User A's profile even with spoofed userId
      const bRes = await requestJson(baseUrl, `/api/haircare/profile?userId=${userA._id}`, { token: tokenB });
      assert.equal(bRes.status, 200);
      assert.equal(bRes.data.hasHairProfile, false);
    });

    await t.test('saves manual assessment, generates recommendations, explains categories, validates inputs', async () => {
      const assess = await requestJson(baseUrl, '/api/haircare/assessment', {
        method: 'POST',
        token: tokenA,
        body: {
          saveToProfile: true,
          answers: {
            hairPattern: 'curly',
            wettingSpeed: 'fast',
            productResponse: 'absorbs_quickly',
            dryFeelAfterWash: 'dries_fast_dry_again',
            scalpOiliness: 'balanced',
            scalpReaction: 'calm',
            concerns: ['Dryness'],
          },
        },
      });
      assert.equal(assess.status, 201);
      assert.equal(assess.data.profile.hairType.value, 'Curly');
      assert.equal(assess.data.profile.assessmentHistory.length, 1);

      const explainOk = await requestJson(baseUrl, '/api/haircare/recommendations/explain/Shampoo', { token: tokenA });
      assert.equal(explainOk.status, 200);
      assert.equal(explainOk.data.explanation.category, 'Shampoo');

      const explain404 = await requestJson(baseUrl, '/api/haircare/recommendations/explain/Nonexistent', { token: tokenA });
      assert.equal(explain404.status, 404);

      const badPut = await requestJson(baseUrl, '/api/haircare/profile', {
        method: 'PUT',
        token: tokenA,
        body: { hairType: 'Straight', subcategory: '4C' },
      });
      assert.equal(badPut.status, 400);
    });
  } finally {
    server.close();

    User.findById = origUserFindById;
    HairProfile.findOne = origHairFindOne;
    HairProfile.prototype.save = origSave;
  }
});
