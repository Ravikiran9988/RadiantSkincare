const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'task03a_recommendations_test_secret_at_least_32_chars';
process.env.NODE_ENV = 'test';
delete process.env.HF_TOKEN;
delete process.env.OPENWEATHER_API_KEY;

const User = require('../models/User1');
const SkinProfile = require('../models/SkinProfile');
const SkinAssessment = require('../models/SkinAssessment');
const { createApp } = require('../server');
const {
  getCatalogProducts,
  getEverydayEssentials,
  getProductById,
} = require('../services/recommendations/productCatalogService');
const {
  CANONICAL_SKIN_TYPES,
  getSkinTypeRule,
} = require('../services/recommendations/skinTypeRules');
const {
  CANONICAL_CONCERNS,
  normalizeConcernKey,
  extractConcernKeys,
  getConcernRule,
} = require('../services/recommendations/concernRules');
const {
  INGREDIENT_KNOWLEDGE,
  findIngredientEntry,
} = require('../services/recommendations/ingredientKnowledge');
const {
  SUITABILITY_CATEGORIES,
  VALID_CLIMATES,
  generateRecommendations,
  explainSingleProduct,
} = require('../services/recommendations/recommendationEngine');

function makeQuery(result) {
  return {
    select: async () => result,
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function signTestToken(user) {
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

test('Task 03A: Catalog integrity & verified ingredient coverage', async (t) => {
  await t.test('loads genuine 132 catalog items + 8 essentials without inventing unavailable fields', async () => {
    const catalog = await getCatalogProducts();
    const essentials = await getEverydayEssentials();

    assert.equal(catalog.length, 132);
    assert.equal(essentials.length, 8);

    for (const item of [...catalog, ...essentials]) {
      assert.equal(item.brand, null);
      assert.equal(item.price, null);
      assert.equal(item.budgetTier, null);
      assert.equal(item.externalUrl, null);
      assert.equal(item.rating, null);
      assert.equal(item.reviewCount, null);
      assert.equal(item.availability, null);
      assert.ok(item.unavailableFields.includes('brand'));
      assert.ok(item.unavailableFields.includes('price'));
      assert.ok(item.unavailableFields.includes('externalUrl'));
      assert.ok(item.unavailableFields.includes('ingredientConcentrations'));
    }
  });

  await t.test('flags Complete Routine entries so step labels are not treated as verified single ingredients', async () => {
    const prod131 = await getProductById('PROD131');
    const prod132 = await getProductById('PROD132');
    assert.ok(prod131.isCompleteRoutine);
    assert.equal(prod131.ingredientDataQuality, 'routine_steps_only');
    assert.deepEqual(prod131.keyIngredients, []);
    assert.ok(prod131.routineStepLabels.includes('Niacinamide Serum'));
    assert.ok(prod132.isCompleteRoutine);
    assert.deepEqual(prod132.keyIngredients, []);
  });

  await t.test('marks fragrance-free only when explicitly stated in catalog text', async () => {
    const explicit = ['PROD019', 'PROD034', 'PROD037', 'PROD052', 'PROD099', 'PROD116'];
    for (const id of explicit) {
      const p = await getProductById(id);
      assert.equal(p.claims.fragranceFree.value, true, `${id} should be catalog fragrance-free`);
      assert.equal(p.claims.fragranceFree.basis, 'catalog_text');
    }
    const equivocal = await getProductById('PROD124');
    assert.equal(equivocal.claims.fragranceFree.value, null);
    assert.equal(equivocal.claims.fragranceFree.basis, 'unverified');

    const regular = await getProductById('PROD001');
    assert.equal(regular.claims.fragranceFree.value, null);
  });

  await t.test('every curated ingredient entry exists in the actual catalog or essentials', async () => {
    const catalog = await getCatalogProducts();
    const essentials = await getEverydayEssentials();
    const allIngredients = [...catalog, ...essentials].flatMap((p) => p.keyIngredients);

    for (const entry of INGREDIENT_KNOWLEDGE) {
      const found = allIngredients.some((raw) => findIngredientEntry(raw)?.id === entry.id);
      assert.equal(found, true, `Ingredient "${entry.id}" should appear in genuine dataset`);
    }
    // Regression: short alias "pha" must not swallow "Alpha Arbutin"
    assert.equal(findIngredientEntry('Alpha Arbutin')?.id, 'alpha-arbutin');
  });
});

test('Task 03A: Skin type & cosmetic concern intelligence rules', async (t) => {
  await t.test('supports every canonical skin type including Uncertain / Not Sure', async () => {
    for (const skinType of CANONICAL_SKIN_TYPES) {
      const rule = getSkinTypeRule(skinType);
      assert.ok(rule, `Rule missing for ${skinType}`);
      assert.ok(rule.summary.length > 20);
      assert.ok(rule.carePrinciples.length >= 1);
      assert.ok(rule.limitations.length >= 1);

      const res = await generateRecommendations({
        overrides: { skinType },
      });
      assert.equal(res.success, true);
      assert.equal(res.profileSummary.effectiveSkinType, skinType);
      assert.equal(res.runtime.requiresLlm, false);
      assert.equal(res.runtime.externalAiUsed, false);
      assert.equal(res.educationalGuidance.skinTypeGuidance.key, skinType);
    }

    assert.equal(getSkinTypeRule('Not Sure').key, 'Uncertain');
    assert.equal(getSkinTypeRule('').key, 'Uncertain');
  });

  await t.test('supports every canonical cosmetic concern, aliases, negation guards, and non-diagnostic phrasing', async () => {
    for (const concern of CANONICAL_CONCERNS) {
      const rule = getConcernRule(concern);
      assert.ok(rule, `Rule missing for ${concern}`);
      assert.ok(rule.description.length > 15);
      assert.ok(rule.careGuidance.length >= 1);
      assert.ok(rule.suitableCategories.length >= 1);
      assert.ok(rule.relevantIngredientIds.length >= 1);
      assert.ok(rule.usagePrecautions.length >= 1);
      assert.ok(rule.cannotDetermine.length >= 1);
      assert.doesNotMatch(rule.description, /\byou have\b|\bdiagnosed\b|\bprescription cure\b/i);

      const res = await generateRecommendations({
        overrides: { skinType: 'Combination', concerns: [concern] },
      });
      assert.equal(res.success, true);
      assert.ok(
        res.educationalGuidance.concernGuidance.some((c) => c.concern === concern),
        `Concern guidance missing for ${concern}`
      );
    }

    assert.equal(normalizeConcernKey('uneven-looking skin tone'), 'Dark Spots');
    assert.equal(normalizeConcernKey('visible pores'), 'Pores');
    assert.equal(normalizeConcernKey('fine-line appearance'), 'Signs of Aging');
    assert.equal(normalizeConcernKey('blemish-prone appearance'), 'Acne & Breakouts');
    assert.equal(normalizeConcernKey('redness or irritation appearance'), 'Redness');
    assert.equal(normalizeConcernKey('not dry'), null);
    assert.equal(normalizeConcernKey('no redness'), null);
    assert.deepEqual(extractConcernKeys('acne and redness but not dry'), ['Acne & Breakouts', 'Redness']);
  });
});

test('Task 03A: Deterministic matching, exclusions, uncertainty, budget & fallback honesty', async (t) => {
  await t.test('handles missing profile honestly with educational guidance and beginner references', async () => {
    const res = await generateRecommendations({});
    assert.equal(res.profileSummary.effectiveSkinType, 'Uncertain');
    assert.equal(res.recommendations.length, 0);
    assert.ok(res.emptyReason.includes('No confirmed skin type'));
    assert.ok(res.fallbackEssentials.length > 0);
    assert.match(res.fallbackEssentials[0].note, /not a personalized match/i);
  });

  await t.test('does not treat uncertain AI assessment as confirmed skin type', async () => {
    const res = await generateRecommendations({
      latestAssessment: {
        _id: new mongoose.Types.ObjectId(),
        method: 'ai',
        status: 'REQUIRES_REVIEW',
        certainty: 'uncertain',
        result: {
          skinType: { value: 'Oily', origin: 'ai_estimated', confidence: 38, uncertain: true },
          concerns: [{ value: 'Acne & Breakouts', origin: 'ai_estimated', confidence: 41 }],
        },
      },
    });
    assert.equal(res.profileSummary.effectiveSkinType, 'Uncertain');
    assert.equal(res.layers.aiEstimated.skinTypeEstimate.usedForMatching, false);
    assert.ok(res.dataNotices.some((n) => n.toLowerCase().includes('uncertain')));
  });

  await t.test('prioritizes user-confirmed skin type over conflicting AI estimate and logs conflict', async () => {
    const res = await generateRecommendations({
      skinProfile: {
        skinType: { value: 'Dry', origin: 'self_reported' },
        concerns: [{ value: 'Dryness', origin: 'self_reported' }],
        sensitivity: { value: 'No', origin: 'self_reported' },
      },
      latestAssessment: {
        _id: new mongoose.Types.ObjectId(),
        method: 'ai',
        status: 'COMPLETED',
        certainty: 'clear',
        result: {
          skinType: { value: 'Oily', origin: 'ai_estimated', confidence: 82, uncertain: false },
          concerns: [{ value: 'Oiliness', origin: 'ai_estimated', confidence: 79 }],
        },
      },
    });
    assert.equal(res.profileSummary.effectiveSkinType, 'Dry');
    assert.equal(res.profileSummary.effectiveSkinTypeOrigin, 'self_reported');
    assert.equal(res.conflicts.length, 1);
    assert.match(res.conflicts[0], /Dry.*Oily/);
    assert.ok(res.layers.aiEstimated.possibleConcerns.some((c) => c.label.startsWith('Possible concern:')));
  });

  await t.test('blocks explicit ingredient exclusions and alias matches from positive recommendations', async () => {
    const res = await generateRecommendations({
      overrides: {
        skinType: 'Oily',
        concerns: ['Acne & Breakouts'],
        exclusions: ['Salicylic Acid', 'Vitamin C'],
        limit: 12,
      },
    });

    for (const entry of res.recommendations) {
      const ings = entry.product.keyIngredients.join(' ').toLowerCase();
      assert.ok(!ings.includes('salicylic'), `Excluded ingredient leaked into ${entry.product.productId}`);
      assert.ok(!ings.includes('ascorb'), `Vitamin C alias leaked into ${entry.product.productId}`);
      assert.ok(!entry.suitability.startsWith('Not recommended'));
    }
    assert.ok(res.excludedRecommendations.length > 0);
    assert.ok(
      res.excludedRecommendations.some(
        (e) =>
          e.suitability === SUITABILITY_CATEGORIES.NOT_RECOMMENDED &&
          e.explanation.exclusionConflicts.some((c) => c.includes('Excluded ingredient match'))
      )
    );

    // Routine bundle lacks itemized ingredients -> Insufficient information when exclusions set
    const bundleCheck = await explainSingleProduct('PROD131', {
      overrides: { skinType: 'Oily', concerns: ['Oiliness'], exclusions: ['Salicylic Acid'] },
    });
    assert.equal(bundleCheck.evaluation.suitability, SUITABILITY_CATEGORIES.INSUFFICIENT_INFO);
  });

  await t.test('does not confuse Zinc PCA exclusion with Zinc Oxide sunscreen filter', async () => {
    const zincProd = await explainSingleProduct('PROD023', {
      overrides: { skinType: 'Sensitive', exclusions: ['zinc'] },
    });
    // PROD023 uses Zinc Oxide (mineral UV filter), so excluding "zinc" must not falsely block it
    assert.notEqual(zincProd.evaluation.suitability, SUITABILITY_CATEGORIES.NOT_RECOMMENDED);

    const zincOxideBlock = await explainSingleProduct('PROD023', {
      overrides: { skinType: 'Sensitive', exclusions: ['zinc oxide'] },
    });
    assert.equal(zincOxideBlock.evaluation.suitability, SUITABILITY_CATEGORIES.NOT_RECOMMENDED);
  });

  await t.test('enforces fragrance-free honesty without falsely claiming unverified items are fragrance-free', async () => {
    const res = await generateRecommendations({
      userPreferences: { fragrancePreference: 'fragrance_free' },
      overrides: { skinType: 'Sensitive', concerns: ['Sensitivity'], limit: 12 },
    });

    for (const entry of res.recommendations) {
      assert.equal(entry.product.claims.fragranceFree.value, true);
    }
    assert.ok(res.insufficientInformation.length > 0);
    assert.ok(
      res.insufficientInformation.every(
        (e) => e.suitability === SUITABILITY_CATEGORIES.INSUFFICIENT_INFO
      )
    );
  });

  await t.test('downgrades strong actives to Possible match when sensitivity is reported', async () => {
    const res = await explainSingleProduct('PROD002', {
      overrides: { skinType: 'Oily', concerns: ['Acne & Breakouts'], sensitivity: 'Yes' },
    });
    // PROD002 has Salicylic Acid + Tea Tree Extract
    assert.equal(res.evaluation.suitability, SUITABILITY_CATEGORIES.POSSIBLE_MATCH);
    assert.ok(res.evaluation.explanation.precautions.some((p) => p.toLowerCase().includes('patch test')));
  });

  await t.test('never turns missing product fields into fabricated positive suitability', async () => {
    const res = await generateRecommendations({
      overrides: { skinType: 'Normal', concerns: ['Dryness'] },
      productsOverride: [
        {
          productId: 'TEST-MISSING',
          productName: 'Incomplete Catalog Sample',
          productType: 'Moisturizer',
          source: 'catalog',
          isCompleteRoutine: false,
          brand: null,
          price: null,
          budgetTier: null,
          externalUrl: null,
          rating: null,
          reviewCount: null,
          availability: null,
          skinTypes: ['Normal'],
          concerns: ['Dryness'],
          keyIngredients: [],
          routineStepLabels: [],
          ingredientDataQuality: 'missing',
          description: 'Sample without ingredient list.',
          whyRecommended: '',
          howToUse: null,
          routine: 'AM | PM',
          tips: null,
          safetyNotes: null,
          claims: {
            fragranceFree: { value: null, basis: 'unavailable', note: 'Fragrance status not specified.' },
            nonComedogenic: { value: null, basis: 'unavailable', note: '' },
            hypoallergenic: { value: null, basis: 'unavailable', note: '' },
            clinicallyTested: { value: null, basis: 'unavailable', note: '' },
          },
          unavailableFields: ['brand', 'price', 'externalUrl', 'ingredientConcentrations', 'fragranceFree'],
        },
      ],
    });
    assert.equal(res.recommendations.length, 0);
    assert.equal(res.insufficientInformation.length, 1);
    assert.equal(res.insufficientInformation[0].suitability, SUITABILITY_CATEGORIES.INSUFFICIENT_INFO);
  });

  await t.test('reports budget preference honestly without fake price filtering', async () => {
    const res = await generateRecommendations({
      userPreferences: { budgetRange: 'budget' },
      overrides: { skinType: 'Normal', concerns: ['Dryness'] },
    });
    assert.equal(res.profileSummary.budgetStatus.requested, 'budget');
    assert.equal(res.profileSummary.budgetStatus.applied, false);
    assert.ok(res.dataNotices.some((n) => n.toLowerCase().includes('budget')));
  });

  await t.test('supports all climate contexts and honest empty category results', async () => {
    for (const climate of VALID_CLIMATES) {
      const res = await generateRecommendations({
        overrides: { skinType: 'Normal', concerns: ['Dryness'], climate },
      });
      assert.equal(res.educationalGuidance.climateGuidance.key, climate);
    }

    const empty = await generateRecommendations({
      overrides: { skinType: 'Oily', concerns: ['Pores'], productType: 'Eye Care' },
    });
    assert.equal(empty.recommendations.length, 0);
    assert.ok(empty.emptyReason);
    assert.ok(empty.educationalGuidance.concernGuidance.length === 1);
  });

  await t.test('is strictly deterministic for identical inputs with no arbitrary precision scores', async () => {
    const input = {
      skinProfile: {
        skinType: { value: 'Combination', origin: 'self_reported' },
        concerns: [{ value: 'Oiliness', origin: 'self_reported' }, { value: 'Pores', origin: 'self_reported' }],
        sensitivity: { value: 'No', origin: 'self_reported' },
      },
      userPreferences: { fragrancePreference: 'no_preference', budgetRange: 'mid_range', climatePreference: 'humid' },
      overrides: { limit: 6 },
    };
    const a = await generateRecommendations(input);
    const b = await generateRecommendations(input);
    assert.deepStrictEqual(a, b);
    for (const entry of a.recommendations) {
      assert.equal(Object.prototype.hasOwnProperty.call(entry, 'score'), false);
      assert.equal(Object.prototype.hasOwnProperty.call(entry, 'matchPercent'), false);
    }
  });
});

test('Task 03A: Recommendation HTTP API auth, isolation, validation & endpoints', async (t) => {
  const userA = {
    _id: new mongoose.Types.ObjectId(),
    email: 'a@example.com',
    username: 'User A',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
    preferences: { fragrancePreference: 'no_preference', budgetRange: 'budget', climatePreference: 'dry' },
  };
  const userB = {
    _id: new mongoose.Types.ObjectId(),
    email: 'b@example.com',
    username: 'User B',
    role: 'user',
    isVerified: true,
    isSuspended: false,
    tokenVersion: 0,
    preferences: { fragrancePreference: 'fragrance_free', budgetRange: 'premium', climatePreference: 'humid' },
  };
  const profileA = {
    userId: userA._id,
    skinType: { value: 'Dry', origin: 'self_reported' },
    concerns: [{ value: 'Dryness', origin: 'self_reported' }],
    sensitivity: { value: 'No', origin: 'self_reported' },
    climate: { value: 'dry', origin: 'self_reported' },
    notes: '',
  };
  const profileB = {
    userId: userB._id,
    skinType: { value: 'Oily', origin: 'self_reported' },
    concerns: [{ value: 'Oiliness', origin: 'self_reported' }],
    sensitivity: { value: 'Yes', origin: 'self_reported' },
    climate: { value: 'humid', origin: 'self_reported' },
    notes: '',
  };

  const origReadyDesc = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  const origUserFindById = User.findById;
  const origProfileFindOne = SkinProfile.findOne;
  const origAssessmentFindOne = SkinAssessment.findOne;

  Object.defineProperty(mongoose.connection, 'readyState', {
    configurable: true,
    get: () => 1,
  });

  User.findById = (id) => {
    const found = [userA, userB].find((u) => String(u._id) === String(id)) || null;
    return makeQuery(found);
  };
  SkinProfile.findOne = (query) => {
    const found = [profileA, profileB].find((p) => String(p.userId) === String(query?.userId)) || null;
    return makeQuery(found);
  };
  SkinAssessment.findOne = () => makeQuery(null);

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const tokenA = signTestToken(userA);

  try {
    await t.test('rejects unauthenticated requests with 401', async () => {
      const res = await requestJson(baseUrl, '/api/recommendations');
      assert.equal(res.status, 401);
    });

    await t.test('ignores client-supplied userId and enforces strict profile ownership', async () => {
      const getRes = await requestJson(baseUrl, `/api/recommendations?userId=${userB._id}`, {
        token: tokenA,
      });
      assert.equal(getRes.status, 200);
      assert.equal(getRes.data.profileSummary.effectiveSkinType, 'Dry');
      assert.equal(getRes.data.profileSummary.requiresFragranceFree, false);

      const postRes = await requestJson(baseUrl, '/api/recommendations/generate', {
        method: 'POST',
        token: tokenA,
        body: { userId: String(userB._id) },
      });
      assert.equal(postRes.status, 200);
      assert.equal(postRes.data.profileSummary.effectiveSkinType, 'Dry');
    });

    await t.test('serves metadata, concern, skin-type, and explain endpoints cleanly', async () => {
      const meta = await requestJson(baseUrl, '/api/recommendations/metadata', { token: tokenA });
      assert.equal(meta.status, 200);
      assert.equal(meta.data.suitabilityCategories.length, 4);

      const concernRes = await requestJson(
        baseUrl,
        '/api/recommendations/concern/uneven%20skin%20tone',
        { token: tokenA }
      );
      assert.equal(concernRes.status, 200);
      assert.equal(concernRes.data.concernIntelligence.key, 'Dark Spots');

      const skinRes = await requestJson(baseUrl, '/api/recommendations/skin-type/Combination', {
        token: tokenA,
      });
      assert.equal(skinRes.status, 200);
      assert.equal(skinRes.data.skinTypeRule.key, 'Combination');

      const explainRes = await requestJson(baseUrl, '/api/recommendations/explain/PROD001', {
        token: tokenA,
      });
      assert.equal(explainRes.status, 200);
      assert.equal(explainRes.data.evaluation.suitability, SUITABILITY_CATEGORIES.GOOD_MATCH);

      const essExplain = await requestJson(baseUrl, '/api/recommendations/explain/ess-001', {
        token: tokenA,
      });
      assert.equal(essExplain.status, 200);
      assert.equal(essExplain.data.evaluation.product.source, 'everyday_essentials');

      const missingRes = await requestJson(baseUrl, '/api/recommendations/explain/PROD999', {
        token: tokenA,
      });
      assert.equal(missingRes.status, 404);
    });

    await t.test('validates invalid parameters with 400', async () => {
      const badConcern = await requestJson(baseUrl, '/api/recommendations/concern/not%20dry', {
        token: tokenA,
      });
      assert.equal(badConcern.status, 400);

      const badSkin = await requestJson(baseUrl, '/api/recommendations/skin-type/Martian', {
        token: tokenA,
      });
      assert.equal(badSkin.status, 400);

      const badPost = await requestJson(baseUrl, '/api/recommendations/generate', {
        method: 'POST',
        token: tokenA,
        body: { skinType: 'InvalidType', limit: 99, budgetRange: 'luxury', climate: 'volcanic' },
      });
      assert.equal(badPost.status, 400);
      assert.ok(badPost.data.errors.skinType);
      assert.ok(badPost.data.errors.limit);
      assert.ok(badPost.data.errors.budgetRange);
      assert.ok(badPost.data.errors.climate);

      const badId = await requestJson(baseUrl, '/api/recommendations/explain/../../etc', {
        token: tokenA,
      });
      assert.ok(badId.status === 400 || badId.status === 404);
    });
  } finally {
    server.close();
    if (origReadyDesc) Object.defineProperty(mongoose.connection, 'readyState', origReadyDesc);
    User.findById = origUserFindById;
    SkinProfile.findOne = origProfileFindOne;
    SkinAssessment.findOne = origAssessmentFindOne;
  }
});
