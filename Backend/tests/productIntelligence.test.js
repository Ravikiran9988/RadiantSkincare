const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

process.env.JWT_SECRET = 'task05_product_intelligence_test_secret_at_least_32_chars';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const SkincarePlan = require('../models/SkincarePlan');
const HaircarePlan = require('../models/HaircarePlan');
const SavedProductItem = require('../models/SavedProductItem');
const SavedIngredientAnalysis = require('../models/SavedIngredientAnalysis');
const SavedProductComparison = require('../models/SavedProductComparison');
const RecentlyViewedProduct = require('../models/RecentlyViewedProduct');
const SavedIngredient = require('../models/SavedIngredient');
const RecentlyViewedIngredient = require('../models/RecentlyViewedIngredient');
const SavedIngredientComparison = require('../models/SavedIngredientComparison');
const { createApp } = require('../server');

const {
  SKINCARE_CATEGORIES,
  HAIRCARE_CATEGORIES,
  validateProductRecord,
  getUnifiedCatalog,
  getCatalogSummary,
} = require('../services/productIntelligence/catalogSchema');
const {
  INGREDIENT_KB,
  listIngredientRecords,
  getIngredientRecordById,
} = require('../services/productIntelligence/ingredientKnowledgeBase');
const { analyzeIngredientList } = require('../services/productIntelligence/ingredientAnalyzerService');
const {
  COMPATIBILITY_LEVELS,
  COMPATIBILITY_RULES,
  checkIngredientsCompatibility,
} = require('../services/productIntelligence/compatibilityRulesEngine');
const {
  PRODUCT_SUITABILITY_LABELS,
  evaluateProductCompatibility,
} = require('../services/productIntelligence/productCompatibilityService');
const { compareProducts } = require('../services/productIntelligence/productComparisonService');
const { findBudgetAlternatives } = require('../services/productIntelligence/budgetAlternativesService');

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
      const idx = store.findIndex((item) => matchFn(item, this));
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

test('Task 05: Unified catalog schema & honest formulation references', async (t) => {
  await t.test('loads 318 non-branded formulation references (210 skincare + 24 essentials + 84 haircare) with zero fake prices', async () => {
    assert.equal(SKINCARE_CATEGORIES.length, 10);
    assert.equal(HAIRCARE_CATEGORIES.length, 9);

    const catalog = await getUnifiedCatalog({ includeDb: false });
    assert.equal(catalog.length, 318);

    const summary = getCatalogSummary(catalog);
    assert.equal(summary.totalProducts, 318);
    assert.equal(summary.skincareCount, 234);
    assert.equal(summary.essentialsCount, 24);
    assert.equal(summary.haircareCount, 84);
    assert.equal(summary.verifiedRetailCount, 0);
    assert.equal(summary.formulationReferenceCount, 318);
    assert.equal(summary.pricedCount, 0);
    assert.equal(summary.haircareNotice, null);
    assert.ok(summary.pricingNotice);
    assert.ok(summary.textures.length >= 6);
    assert.ok(summary.topIngredients.length >= 10);
    assert.ok(summary.subcategoriesByDomain.essentials.length >= 5);

    const prod001 = catalog.find((p) => p.productId === 'PROD001');
    const prod131 = catalog.find((p) => p.productId === 'PROD131');
    const ess001 = catalog.find((p) => p.productId === 'ess-001');
    const hair001 = catalog.find((p) => p.productId === 'HAIR001');
    assert.ok(prod001);
    assert.equal(prod001.verificationStatus, 'formulation_reference');
    assert.equal(prod001.isPurchasable, false);
    assert.equal(prod001.price, null);
    assert.equal(prod001.brand, null);
    assert.ok(prod131);
    assert.equal(prod131.isCompleteRoutine, true);
    assert.ok(ess001);
    assert.ok(hair001);
    assert.equal(hair001.domain, 'haircare');
  });

  await t.test('validateProductRecord enforces schema honesty (currency, URL, brand for verified)', () => {
    assert.equal(
      validateProductRecord({
        productId: 'TEST-001',
        productName: 'Gentle Shampoo Reference',
        domain: 'haircare',
        category: 'Shampoo',
        verificationStatus: 'formulation_reference',
      }).valid,
      true
    );

    assert.equal(
      validateProductRecord({
        productId: 'TEST-002',
        productName: 'Missing Currency',
        domain: 'skincare',
        category: 'Serum',
        price: 19.99,
      }).valid,
      false
    );

    assert.equal(
      validateProductRecord({
        productId: 'TEST-003',
        productName: 'Bad URL',
        domain: 'skincare',
        category: 'Serum',
        officialUrl: 'javascript:alert(1)',
      }).valid,
      false
    );

    assert.equal(
      validateProductRecord({
        productId: 'TEST-004',
        productName: 'Verified Without Brand',
        domain: 'skincare',
        category: 'Cleanser',
        verificationStatus: 'verified',
      }).valid,
      false
    );
  });
});

test('Task 05: Ingredient KB & Ingredient Analyzer normalization and safety boundaries', async (t) => {
  await t.test('curated KB has 231 distinct records with evidence metadata, sources, and review dates', () => {
    assert.equal(INGREDIENT_KB.length, 231);
    const seenIds = new Set();
    for (const rec of INGREDIENT_KB) {
      assert.ok(rec.id && rec.name && rec.inciName && rec.category);
      assert.ok(!seenIds.has(rec.id), `Duplicate ID: ${rec.id}`);
      seenIds.add(rec.id);
      assert.ok(rec.evidenceLevel);
      assert.ok(rec.sourceReference);
      assert.ok(Array.isArray(rec.sources) && rec.sources.length >= 1);
      assert.ok(rec.lastReviewedAt);
    }
    const hairItems = listIngredientRecords({ domain: 'haircare' });
    assert.ok(hairItems.length >= 60);
    const skinItems = listIngredientRecords({ domain: 'skincare' });
    assert.ok(skinItems.length >= 100);
    assert.ok(getIngredientRecordById('niacinamide'));
    assert.ok(getIngredientRecordById('amodimethicone'));
    assert.ok(getIngredientRecordById('behentrimonium-methosulfate'));
  });

  await t.test('handles aliases, formatting, alcohol disambiguation, alpha arbutin vs pha, zinc vs zinc oxide', () => {
    const raw =
      '• Aqua (Water)\nVitamin B3 (5%); Cetearyl Alcohol, Alcohol Denat.,\nAlpha Arbutin, Zinc Oxide (10%), Alcohol, Oil, TotallyFakePolymer123';
    const result = analyzeIngredientList(raw, { domain: 'both', userExclusions: ['parfum'] });

    assert.equal(result.valid, true);
    assert.equal(result.summary.safetyScore, null);
    assert.equal(result.summary.listComplete, false);

    const recIds = result.recognized.map((r) => r.id);
    assert.ok(recIds.includes('aqua'));
    assert.ok(recIds.includes('niacinamide'), 'Vitamin B3 should map to niacinamide');
    assert.ok(recIds.includes('cetyl-stearyl-alcohol'), 'Cetearyl alcohol should map to fatty alcohol');
    assert.ok(recIds.includes('alcohol-denat'), 'Alcohol denat should map separately');
    assert.ok(recIds.includes('alpha-arbutin'), 'Alpha Arbutin must not match PHA');
    assert.ok(!recIds.includes('pha'));
    assert.ok(recIds.includes('zinc-oxide'), 'Zinc Oxide should map to zinc-oxide');
    assert.ok(!recIds.includes('zinc'), 'Zinc Oxide must not false-match Zinc');

    const ambigTerms = result.ambiguous.map((a) => a.rawInput.toLowerCase());
    assert.ok(ambigTerms.includes('alcohol'));
    assert.ok(ambigTerms.includes('oil'));

    const unknownTerms = result.unknown.map((u) => u.rawInput);
    assert.ok(unknownTerms.includes('TotallyFakePolymer123'));
  });

  await t.test('rejects empty, non-text, and oversized inputs cleanly', () => {
    assert.equal(analyzeIngredientList('').valid, false);
    assert.equal(analyzeIngredientList('   , ; ').valid, false);
    assert.equal(analyzeIngredientList(12345).valid, false);
    assert.equal(analyzeIngredientList('a'.repeat(5001)).valid, false);
  });

  await t.test('flags explicit user exclusions even when ingredient is listed directly', () => {
    const res = analyzeIngredientList('Aqua, Glycerin, Fragrance', { userExclusions: ['fragrance'] });
    assert.equal(res.valid, true);
    assert.ok(res.exclusionMatches.length >= 1);
    assert.ok(res.cautionHighlights.some((c) => c.toLowerCase().includes('fragrance')));
  });
});

test('Task 05: Compatibility rules engine', async (t) => {
  await t.test('classifies compatible, use-with-care, potential-irritation, and insufficient-information pairs accurately', () => {
    assert.ok(COMPATIBILITY_RULES.length >= 35);

    const good = checkIngredientsCompatibility(['Niacinamide', 'Hyaluronic Acid']);
    assert.equal(good.overallSummary, COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE);

    const care = checkIngredientsCompatibility(['Vitamin C', 'Salicylic Acid'], { isSensitive: true });
    assert.equal(care.overallSummary, COMPATIBILITY_LEVELS.USE_WITH_CARE);
    assert.ok(
      care.pairResults[0].precautions.some((p) => p.toLowerCase().includes('sensitivity'))
    );

    const irr1 = checkIngredientsCompatibility(['Salicylic Acid', 'Retinol']);
    assert.equal(irr1.overallSummary, COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION);

    const irr2 = checkIngredientsCompatibility(['Vitamin C', 'Benzoyl Peroxide']);
    assert.equal(irr2.overallSummary, COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION);

    const unknownPair = checkIngredientsCompatibility(['Aqua', 'Argan Oil']);
    assert.equal(unknownPair.overallSummary, COMPATIBILITY_LEVELS.INSUFFICIENT_INFO);
  });

  await t.test('flags recorded exclusions and rejects fewer than 2 ingredients', () => {
    assert.equal(checkIngredientsCompatibility(['Niacinamide']).valid, false);
    const ex = checkIngredientsCompatibility(['Niacinamide', 'Salicylic Acid'], {
      userExclusions: ['salicylic acid'],
    });
    assert.ok(ex.sensitivityAlerts.length >= 1);
  });
});

test('Task 05: Personalized product compatibility (skincare & haircare)', async (t) => {
  await t.test('skincare honors profile exclusions and sensitive-skin cautions without overriding exclusions', async () => {
    const catalog = await getUnifiedCatalog();
    const bhaItem = catalog.find((p) => (p.keyIngredients || []).some((i) => /salicylic acid/i.test(i)));
    assert.ok(bhaItem);

    const blocked = evaluateProductCompatibility(bhaItem, {
      skinProfile: { skinType: { value: 'Oily' }, concerns: [{ value: 'Acne' }] },
      skincarePlan: { preferences: { exclusions: ['Salicylic Acid'] } },
    });
    assert.equal(blocked.suitability, PRODUCT_SUITABILITY_LABELS.NOT_RECOMMENDED);

    const empty = evaluateProductCompatibility(bhaItem, {});
    assert.equal(empty.suitability, PRODUCT_SUITABILITY_LABELS.INSUFFICIENT_INFO);
  });

  await t.test('haircare evaluates HairProfile, exclusions, and sensitive-scalp fragrance warnings', () => {
    const hairProduct = {
      productId: 'HAIR-REF-001',
      productName: 'Sample Conditioning Shampoo',
      domain: 'haircare',
      category: 'Shampoo',
      hairTypes: ['Wavy', 'Curly'],
      concerns: ['Dryness', 'Frizz'],
      keyIngredients: ['Glycerin', 'Parfum'],
      fullIngredientList: ['Aqua', 'Glycerin', 'Parfum'],
      claims: { fragranceFree: { value: false } },
      unavailableFields: ['price'],
    };

    const excluded = evaluateProductCompatibility(hairProduct, {
      hairProfile: {
        hairType: { value: 'Curly' },
        concerns: [{ value: 'Dryness' }],
        preferences: { knownSensitivities: ['Parfum'] },
      },
    });
    assert.equal(excluded.suitability, PRODUCT_SUITABILITY_LABELS.NOT_RECOMMENDED);

    const sensitive = evaluateProductCompatibility(hairProduct, {
      hairProfile: {
        hairType: { value: 'Curly' },
        scalpType: { value: 'Sensitive' },
        concerns: [{ value: 'Frizz' }],
      },
    });
    assert.equal(sensitive.suitability, PRODUCT_SUITABILITY_LABELS.USE_WITH_CARE);

    const noProfile = evaluateProductCompatibility(hairProduct, {});
    assert.equal(noProfile.suitability, PRODUCT_SUITABILITY_LABELS.INSUFFICIENT_INFO);
  });
});

test('Task 05: Product comparison & budget-aware alternatives honesty', async (t) => {
  await t.test('compares 2–4 products with warnings, no winner, and missing prices never treated as 0', () => {
    const p1 = {
      productId: 'P1',
      productName: 'Gentle Cleanser',
      domain: 'skincare',
      category: 'Cleanser',
      verificationStatus: 'formulation_reference',
      keyIngredients: ['Glycerin', 'Ceramides'],
      concerns: ['Dryness'],
      price: null,
      currency: null,
    };
    const p2 = {
      productId: 'P2',
      productName: 'Scalp Shampoo',
      domain: 'haircare',
      category: 'Shampoo',
      verificationStatus: 'formulation_reference',
      keyIngredients: ['Glycerin', 'Panthenol'],
      concerns: ['Dryness'],
      price: null,
      currency: null,
    };
    const res = compareProducts([p1, p2]);
    assert.equal(res.valid, true);
    assert.equal(res.likeForLike, false);
    assert.equal(res.overallWinner, null);
    assert.equal(res.priceComparison.comparable, false);
    assert.ok(res.warnings.length >= 2);
    assert.deepEqual(res.sharedIngredients, ['Glycerin']);
    assert.equal(res.items[0].price, null);

    // Mismatched currencies must NOT be compared directly
    const usd = { ...p1, productId: 'U1', price: 15, currency: 'USD', sizeValue: 100, sizeUnit: 'ml' };
    const inr = { ...p1, productId: 'I1', price: 500, currency: 'INR', sizeValue: 100, sizeUnit: 'ml' };
    const crossCurr = compareProducts([usd, inr]);
    assert.equal(crossCurr.priceComparison.comparable, false);

    // Matching currency + same sizeUnit computes exact unitPrice
    const usd2 = { ...p1, productId: 'U2', price: 30, currency: 'USD', sizeValue: 200, sizeUnit: 'ml' };
    const sameCurr = compareProducts([usd, usd2]);
    assert.equal(sameCurr.priceComparison.comparable, true);
    assert.equal(sameCurr.priceComparison.perUnitComparable, true);
    assert.equal(sameCurr.items[0].price.unitPrice, 0.15);
    assert.equal(sameCurr.items[1].price.unitPrice, 0.15);
  });

  await t.test('budget alternatives compare prices strictly when verified and matching currency', () => {
    const target = {
      productId: 'T1',
      productName: 'Target Serum',
      domain: 'skincare',
      category: 'Serum',
      concerns: ['Dullness'],
      keyIngredients: ['Niacinamide'],
      price: 25,
      currency: 'USD',
    };
    const cheaper = {
      productId: 'C1',
      productName: 'Cheaper Serum',
      domain: 'skincare',
      category: 'Serum',
      concerns: ['Dullness'],
      keyIngredients: ['Niacinamide'],
      price: 12,
      currency: 'USD',
    };
    const otherCurr = {
      productId: 'C2',
      productName: 'Other Currency Serum',
      domain: 'skincare',
      category: 'Serum',
      concerns: ['Dullness'],
      keyIngredients: ['Niacinamide'],
      price: 900,
      currency: 'INR',
    };
    const unpriced = {
      productId: 'C3',
      productName: 'Reference Serum',
      domain: 'skincare',
      category: 'Serum',
      concerns: ['Dullness'],
      keyIngredients: ['Niacinamide'],
      price: null,
      currency: null,
    };

    const res = findBudgetAlternatives(target, [target, cheaper, otherCurr, unpriced]);
    assert.equal(res.pricingComparisonAvailable, true);
    assert.equal(res.alternatives[0].productId, 'C1');
    assert.equal(res.alternatives[0].priceRelation, 'lower_verified_price');
    assert.equal(res.alternatives[0].priceDifference, -13);
    assert.equal(res.alternatives.find((a) => a.productId === 'C2').priceRelation, 'different_currency');
    assert.equal(res.alternatives.find((a) => a.productId === 'C3').priceRelation, 'price_unavailable');

    const noPricesRes = findBudgetAlternatives(unpriced, [unpriced, { ...unpriced, productId: 'C4' }]);
    assert.equal(noPricesRes.pricingComparisonAvailable, false);
  });
});

test('Task 05: API routes, optionalAuth, saved-item CRUD & cross-user isolation', async () => {
  const userA = { _id: randomUUID(), role: 'user', tokenVersion: 0, isVerified: true, isSuspended: false, preferences: {} };
  const userB = { _id: randomUUID(), role: 'user', tokenVersion: 0, isVerified: true, isSuspended: false, preferences: {} };
  const tokenA = signToken(userA);
  const tokenB = signToken(userB);

  

  const savedProductsStore = [];
  const savedAnalysesStore = [];
  const savedComparisonsStore = [];
  const recentlyViewedStore = [];
  const savedIngredientsStore = [];
  const recentIngredientsStore = [];
  const savedIngComparisonsStore = [];

  const originals = {
    userFindById: User.findById,
    skinFindOne: SkinProfile.findOne,
    hairFindOne: HairProfile.findOne,
    skinPlanFindOne: SkincarePlan.findOne,
    hairPlanFindOne: HaircarePlan.findOne,
    spFind: SavedProductItem.find,
    spFindOne: SavedProductItem.findOne,
    spCreate: SavedProductItem.create,
    spDeleteOne: SavedProductItem.deleteOne,
    saFind: SavedIngredientAnalysis.find,
    saCreate: SavedIngredientAnalysis.create,
    saDeleteOne: SavedIngredientAnalysis.deleteOne,
    scFind: SavedProductComparison.find,
    scCreate: SavedProductComparison.create,
    scDeleteOne: SavedProductComparison.deleteOne,
    rvFind: RecentlyViewedProduct.find,
    rvFindOne: RecentlyViewedProduct.findOne,
    rvCreate: RecentlyViewedProduct.create,
    rvDeleteOne: RecentlyViewedProduct.deleteOne,
    siFind: SavedIngredient.find,
    siFindOne: SavedIngredient.findOne,
    siCreate: SavedIngredient.create,
    siDeleteOne: SavedIngredient.deleteOne,
    riFind: RecentlyViewedIngredient.find,
    riFindOne: RecentlyViewedIngredient.findOne,
    riCreate: RecentlyViewedIngredient.create,
    riDeleteOne: RecentlyViewedIngredient.deleteOne,
    sicFind: SavedIngredientComparison.find,
    sicCreate: SavedIngredientComparison.create,
    sicDeleteOne: SavedIngredientComparison.deleteOne,
  };

  User.findById = (id) => {
    const found = [userA, userB].find((u) => String(u._id) === String(id)) || null;
    return makeQuery(found);
  };
  SkinProfile.findOne = () => makeQuery(null);
  HairProfile.findOne = () => makeQuery(null);
  SkincarePlan.findOne = () => makeQuery(null);
  HaircarePlan.findOne = () => makeQuery(null);

  SavedProductItem.find = (q) => makeQuery(savedProductsStore.filter((i) => String(i.userId) === String(q.userId)));
  SavedProductItem.findOne = (q) => {
    const hit = savedProductsStore.find(
      (i) => String(i.userId) === String(q.userId) && i.productId === q.productId
    );
    return makeQuery(hit ? makeDoc(hit, savedProductsStore, (a, b) => String(a.userId) === String(b.userId) && a.productId === b.productId) : null);
  };
  SavedProductItem.create = async (data) => {
    const doc = makeDoc({ ...data, _id: randomUUID(), createdAt: new Date() }, savedProductsStore, (a, b) => String(a._id) === String(b._id));
    await doc.save();
    return doc;
  };
  SavedProductItem.deleteOne = async (q) => {
    const idx = savedProductsStore.findIndex(
      (i) => String(i.userId) === String(q.userId) && i.productId === q.productId
    );
    if (idx >= 0) {
      savedProductsStore.splice(idx, 1);
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  };

  SavedIngredientAnalysis.find = (q) => makeQuery(savedAnalysesStore.filter((i) => String(i.userId) === String(q.userId)));
  SavedIngredientAnalysis.create = async (data) => {
    const doc = makeDoc({ ...data, _id: randomUUID(), createdAt: new Date() }, savedAnalysesStore, (a, b) => String(a._id) === String(b._id));
    await doc.save();
    return doc;
  };
  SavedIngredientAnalysis.deleteOne = async (q) => {
    const idx = savedAnalysesStore.findIndex(
      (i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId)
    );
    if (idx >= 0) {
      savedAnalysesStore.splice(idx, 1);
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  };

  SavedProductComparison.find = (q) => makeQuery(savedComparisonsStore.filter((i) => String(i.userId) === String(q.userId)));
  SavedProductComparison.create = async (data) => {
    const doc = makeDoc({ ...data, _id: randomUUID(), createdAt: new Date() }, savedComparisonsStore, (a, b) => String(a._id) === String(b._id));
    await doc.save();
    return doc;
  };
  SavedProductComparison.deleteOne = async (q) => {
    const idx = savedComparisonsStore.findIndex(
      (i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId)
    );
    if (idx >= 0) {
      savedComparisonsStore.splice(idx, 1);
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  };

  RecentlyViewedProduct.find = (q) => ({
    sort: async () =>
      recentlyViewedStore
        .filter((i) => String(i.userId) === String(q.userId))
        .sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt)),
  });
  RecentlyViewedProduct.findOne = (q) => {
    const hit = recentlyViewedStore.find(
      (i) => String(i.userId) === String(q.userId) && i.productId === q.productId
    );
    return makeQuery(hit ? makeDoc(hit, recentlyViewedStore, (a, b) => String(a.userId) === String(b.userId) && a.productId === b.productId) : null);
  };
  RecentlyViewedProduct.create = async (data) => {
    const doc = makeDoc({ ...data, _id: randomUUID(), createdAt: new Date() }, recentlyViewedStore, (a, b) => String(a._id) === String(b._id));
    await doc.save();
    return doc;
  };
  RecentlyViewedProduct.deleteOne = async (q) => {
    const idx = recentlyViewedStore.findIndex(
      (i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId)
    );
    if (idx >= 0) {
      recentlyViewedStore.splice(idx, 1);
      return { deletedCount: 1 };
    }
    return { deletedCount: 0 };
  };

  SavedIngredient.find = (q) => makeQuery(savedIngredientsStore.filter((i) => String(i.userId) === String(q.userId)));
  SavedIngredient.findOne = (q) => {
    const hit = savedIngredientsStore.find(
      (i) => String(i.userId) === String(q.userId) && i.ingredientId === q.ingredientId
    );
    return makeQuery(hit ? makeDoc(hit, savedIngredientsStore, (a, b) => String(a.userId) === String(b.userId) && a.ingredientId === b.ingredientId) : null);
  };
  SavedIngredient.create = async (data) => {
    const doc = makeDoc({ ...data, _id: randomUUID(), createdAt: new Date() }, savedIngredientsStore, (a, b) => String(a._id) === String(b._id));
    await doc.save();
    return doc;
  };
  SavedIngredient.deleteOne = async (q) => {
    const idx = savedIngredientsStore.findIndex(
      (i) => String(i.userId) === String(q.userId) && i.ingredientId === q.ingredientId
    );
    if (idx >= 0) { savedIngredientsStore.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  RecentlyViewedIngredient.find = (q) => ({
    sort: async () => recentIngredientsStore
      .filter((i) => String(i.userId) === String(q.userId))
      .sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt)),
  });
  RecentlyViewedIngredient.findOne = (q) => {
    const hit = recentIngredientsStore.find(
      (i) => String(i.userId) === String(q.userId) && i.ingredientId === q.ingredientId
    );
    return makeQuery(hit ? makeDoc(hit, recentIngredientsStore, (a, b) => String(a.userId) === String(b.userId) && a.ingredientId === b.ingredientId) : null);
  };
  RecentlyViewedIngredient.create = async (data) => {
    const doc = makeDoc({ ...data, _id: randomUUID(), createdAt: new Date() }, recentIngredientsStore, (a, b) => String(a._id) === String(b._id));
    await doc.save();
    return doc;
  };
  RecentlyViewedIngredient.deleteOne = async (q) => {
    const idx = recentIngredientsStore.findIndex(
      (i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId)
    );
    if (idx >= 0) { recentIngredientsStore.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  SavedIngredientComparison.find = (q) => makeQuery(savedIngComparisonsStore.filter((i) => String(i.userId) === String(q.userId)));
  SavedIngredientComparison.create = async (data) => {
    const doc = makeDoc({ ...data, _id: randomUUID(), createdAt: new Date() }, savedIngComparisonsStore, (a, b) => String(a._id) === String(b._id));
    await doc.save();
    return doc;
  };
  SavedIngredientComparison.deleteOne = async (q) => {
    const idx = savedIngComparisonsStore.findIndex(
      (i) => String(i._id) === String(q._id) && String(i.userId) === String(q.userId)
    );
    if (idx >= 0) { savedIngComparisonsStore.splice(idx, 1); return { deletedCount: 1 }; }
    return { deletedCount: 0 };
  };

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // Guest public access
    const meta = await requestJson(baseUrl, '/api/product-intelligence/metadata');
    assert.equal(meta.status, 200);
    assert.equal(meta.data.catalogSummary.totalProducts, 318);
    assert.equal(meta.data.catalogSummary.skincareCount, 234);
    assert.equal(meta.data.catalogSummary.essentialsCount, 24);
    assert.equal(meta.data.catalogSummary.haircareCount, 84);
    assert.equal(meta.data.ingredientCount, 231);

    // Ingredients metadata, filtering, sorting, compare, detail & relationship checks
    const ingMeta = await requestJson(baseUrl, '/api/product-intelligence/ingredients/metadata');
    assert.equal(ingMeta.status, 200);
    assert.equal(ingMeta.data.stats.totalIngredients, 231);
    assert.equal(ingMeta.data.stats.skincareCount, 200);
    assert.equal(ingMeta.data.stats.haircareCount, 161);
    assert.ok(ingMeta.data.productLinkStats.totalMatchedKeyLinks >= 950);
    assert.ok(ingMeta.data.featuredSpotlights.length >= 6);

    const ingSearch = await requestJson(baseUrl, '/api/product-intelligence/ingredients?domain=haircare&q=amodimethicone');
    assert.equal(ingSearch.status, 200);
    assert.ok(ingSearch.data.items.some((i) => i.id === 'amodimethicone'));

    const ingDetail = await requestJson(baseUrl, '/api/product-intelligence/ingredients/niacinamide');
    assert.equal(ingDetail.status, 200);
    assert.ok(ingDetail.data.relatedProductStats.totalMatchedCount > 0);
    assert.ok(ingDetail.data.relatedProducts.every((p) => p.relationshipType));
    assert.ok(Array.isArray(ingDetail.data.compatibilityRules) && ingDetail.data.compatibilityRules.length > 0);

    const ingCmp = await requestJson(baseUrl, '/api/product-intelligence/ingredients/compare', {
      method: 'POST',
      body: { ingredientIds: ['dimethicone', 'amodimethicone'] },
    });
    assert.equal(ingCmp.status, 200);
    assert.equal(ingCmp.data.comparison.overallWinner, null);
    assert.equal(ingCmp.data.comparison.items.length, 2);

    // Saved ingredients, recently viewed & ingredient comparison auth + isolation
    assert.equal((await requestJson(baseUrl, '/api/product-intelligence/saved-ingredients')).status, 401);
    assert.equal((await requestJson(baseUrl, '/api/product-intelligence/recently-viewed-ingredients')).status, 401);
    assert.equal(
      (await requestJson(baseUrl, '/api/product-intelligence/saved-ingredients', {
        method: 'POST',
        token: tokenA,
        body: { ingredientId: 'ceramide-np', note: 'Barrier pick' },
      })).status,
      201
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/product-intelligence/saved-ingredients', { token: tokenB })).data.items.length,
      0
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/product-intelligence/saved-ingredients/ceramide-np', { method: 'DELETE', token: tokenB })).status,
      404
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/product-intelligence/recently-viewed-ingredients', {
        method: 'POST',
        token: tokenA,
        body: { ingredientId: 'niacinamide' },
      })).status,
      200
    );
    assert.equal(
      (await requestJson(baseUrl, '/api/product-intelligence/recently-viewed-ingredients', { token: tokenB })).data.items.length,
      0
    );
    const saveIngCmp = await requestJson(baseUrl, '/api/product-intelligence/saved-ingredient-comparisons', {
      method: 'POST',
      token: tokenA,
      body: { label: 'Silicones', ingredientIds: ['dimethicone', 'amodimethicone'] },
    });
    assert.equal(saveIngCmp.status, 201);
    assert.equal(
      (await requestJson(baseUrl, `/api/product-intelligence/saved-ingredient-comparisons/${saveIngCmp.data.item.id}`, {
        method: 'DELETE',
        token: tokenB,
      })).status,
      404
    );
    assert.equal(
      (await requestJson(baseUrl, `/api/product-intelligence/saved-ingredient-comparisons/${saveIngCmp.data.item.id}`, {
        method: 'DELETE',
        token: tokenA,
      })).status,
      200
    );

    // Collection & texture filters + new sort modes
    const essRes = await requestJson(baseUrl, '/api/product-intelligence/products?domain=essentials&limit=30');
    assert.equal(essRes.status, 200);
    assert.equal(essRes.data.pagination.total, 24);
    assert.ok(essRes.data.items.every((p) => p.isEverydayEssential === true));

    const balmRes = await requestJson(baseUrl, '/api/product-intelligence/products?texture=Balm&sort=category&limit=20');
    assert.equal(balmRes.status, 200);
    assert.ok(balmRes.data.pagination.total >= 5);
    assert.ok(balmRes.data.items.every((p) => p.texture === 'Balm'));

    const recSortGuest = await requestJson(baseUrl, '/api/product-intelligence/products?sort=recommended&limit=6');
    assert.equal(recSortGuest.status, 200);
    assert.ok(recSortGuest.data.sortNotices.length >= 1);

    // Product detail includes ingredientLinks (recognized + unknown flagged honestly)
    const detailRes = await requestJson(baseUrl, '/api/product-intelligence/products/PROD134');
    assert.equal(detailRes.status, 200);
    assert.ok(Array.isArray(detailRes.data.ingredientLinks) && detailRes.data.ingredientLinks.length >= 3);
    assert.ok(detailRes.data.ingredientLinks.some((il) => il.recognized && il.slug));

    // Grouped alternatives returned cleanly without fake pricing
    const altRes = await requestJson(baseUrl, '/api/product-intelligence/products/PROD134/alternatives');
    assert.equal(altRes.status, 200);
    assert.ok(altRes.data.groupedAlternatives);
    assert.ok(Array.isArray(altRes.data.groupedAlternatives.simplerForBeginners));
    assert.ok(Array.isArray(altRes.data.groupedAlternatives.complementarySteps));

    // Recommendations endpoint: manual skin fallback does NOT treat skin type as hair type
    const manualRecs = await requestJson(
      baseUrl,
      '/api/product-intelligence/recommendations?domain=all&skinType=Dry&skinConcern=Dryness&limit=5'
    );
    assert.equal(manualRecs.status, 200);
    assert.equal(manualRecs.data.profileCompleteness.skincareReady, true);
    assert.equal(manualRecs.data.profileCompleteness.haircareReady, false);
    assert.ok(manualRecs.data.counts.goodMatches > 0);
    assert.ok(manualRecs.data.groups.goodMatches.every((g) => g.product.domain === 'skincare'));

    // Recently viewed requires auth & enforces strict cross-user isolation
    assert.equal((await requestJson(baseUrl, '/api/product-intelligence/recently-viewed')).status, 401);
    const rvPostA = await requestJson(baseUrl, '/api/product-intelligence/recently-viewed', {
      method: 'POST',
      token: tokenA,
      body: { productId: 'PROD134' },
    });
    assert.equal(rvPostA.status, 200);
    const rvGetA = await requestJson(baseUrl, '/api/product-intelligence/recently-viewed', { token: tokenA });
    assert.equal(rvGetA.status, 200);
    assert.equal(rvGetA.data.items.length, 1);
    assert.equal(rvGetA.data.items[0].productId, 'PROD134');
    const rvGetB = await requestJson(baseUrl, '/api/product-intelligence/recently-viewed', { token: tokenB });
    assert.equal(rvGetB.status, 200);
    assert.equal(rvGetB.data.items.length, 0);

    const guestProducts = await requestJson(baseUrl, '/api/product-intelligence/products?sort=price_asc&limit=5');
    assert.equal(guestProducts.status, 200);
    assert.equal(guestProducts.data.authenticated, false);
    assert.equal(guestProducts.data.items.length, 5);
    assert.ok(guestProducts.data.sortNotices.length >= 1);

    // Invalid token on optionalAuth route must fail with 401
    const badToken = await requestJson(baseUrl, '/api/product-intelligence/products', {
      token: 'not-a-valid-jwt',
    });
    assert.equal(badToken.status, 401);

    // Guest cannot access saved endpoints
    assert.equal((await requestJson(baseUrl, '/api/product-intelligence/saved-products')).status, 401);
    assert.equal((await requestJson(baseUrl, '/api/product-intelligence/saved-analyses')).status, 401);
    assert.equal((await requestJson(baseUrl, '/api/product-intelligence/saved-comparisons')).status, 401);

    // Public analyzer & compatibility & compare
    const analRes = await requestJson(baseUrl, '/api/product-intelligence/ingredients/analyze', {
      method: 'POST',
      body: { ingredientList: 'Aqua, Niacinamide, MysteryIngredient', domain: 'skincare' },
    });
    assert.equal(analRes.status, 200);
    assert.equal(analRes.data.analysis.summary.safetyScore, null);

    const badCompat = await requestJson(baseUrl, '/api/product-intelligence/ingredients/compatibility', {
      method: 'POST',
      body: { ingredients: ['Niacinamide'] },
    });
    assert.equal(badCompat.status, 400);

    const cmpRes = await requestJson(baseUrl, '/api/product-intelligence/compare', {
      method: 'POST',
      body: { productIds: ['PROD001', 'PROD002'] },
    });
    assert.equal(cmpRes.status, 200);
    assert.equal(cmpRes.data.comparison.overallWinner, null);

    // Save product as User A (even if spoofed userId is sent, server uses req.user.id)
    const saveProdA = await requestJson(baseUrl, '/api/product-intelligence/saved-products', {
      method: 'POST',
      token: tokenA,
      body: { productId: 'PROD001', note: 'Morning reference', userId: String(userB._id) },
    });
    assert.equal(saveProdA.status, 201);
    assert.equal(String(saveProdA.data.item.userId), String(userA._id));

    // User B cannot see or delete User A's saved product
    const listB = await requestJson(baseUrl, '/api/product-intelligence/saved-products', { token: tokenB });
    assert.equal(listB.status, 200);
    assert.equal(listB.data.items.length, 0);

    const delByB = await requestJson(baseUrl, '/api/product-intelligence/saved-products/PROD001', {
      method: 'DELETE',
      token: tokenB,
    });
    assert.equal(delByB.status, 404);

    // User A can save & User B cannot delete analysis or comparison
    const saveAnalA = await requestJson(baseUrl, '/api/product-intelligence/saved-analyses', {
      method: 'POST',
      token: tokenA,
      body: { label: 'My Serum', ingredientList: 'Aqua, Niacinamide', domain: 'skincare' },
    });
    assert.equal(saveAnalA.status, 201);
    const analId = saveAnalA.data.item.id;
    assert.equal(
      (await requestJson(baseUrl, `/api/product-intelligence/saved-analyses/${analId}`, { method: 'DELETE', token: tokenB })).status,
      404
    );
    assert.equal(
      (await requestJson(baseUrl, `/api/product-intelligence/saved-analyses/${analId}`, { method: 'DELETE', token: tokenA })).status,
      200
    );

    const saveCmpA = await requestJson(baseUrl, '/api/product-intelligence/saved-comparisons', {
      method: 'POST',
      token: tokenA,
      body: { label: 'Cleanser Compare', productIds: ['PROD001', 'PROD002'] },
    });
    assert.equal(saveCmpA.status, 201);
    const cmpId = saveCmpA.data.item.id;
    assert.equal(
      (await requestJson(baseUrl, `/api/product-intelligence/saved-comparisons/${cmpId}`, { method: 'DELETE', token: tokenB })).status,
      404
    );
    assert.equal(
      (await requestJson(baseUrl, `/api/product-intelligence/saved-comparisons/${cmpId}`, { method: 'DELETE', token: tokenA })).status,
      200
    );

    // User A deletes own saved product
    assert.equal(
      (await requestJson(baseUrl, '/api/product-intelligence/saved-products/PROD001', { method: 'DELETE', token: tokenA })).status,
      200
    );
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));

    User.findById = originals.userFindById;
    SkinProfile.findOne = originals.skinFindOne;
    HairProfile.findOne = originals.hairFindOne;
    SkincarePlan.findOne = originals.skinPlanFindOne;
    HaircarePlan.findOne = originals.hairPlanFindOne;
    SavedProductItem.find = originals.spFind;
    SavedProductItem.findOne = originals.spFindOne;
    SavedProductItem.create = originals.spCreate;
    SavedProductItem.deleteOne = originals.spDeleteOne;
    SavedIngredientAnalysis.find = originals.saFind;
    SavedIngredientAnalysis.create = originals.saCreate;
    SavedIngredientAnalysis.deleteOne = originals.saDeleteOne;
    SavedProductComparison.find = originals.scFind;
    SavedProductComparison.create = originals.scCreate;
    SavedProductComparison.deleteOne = originals.scDeleteOne;
    RecentlyViewedProduct.find = originals.rvFind;
    RecentlyViewedProduct.findOne = originals.rvFindOne;
    RecentlyViewedProduct.create = originals.rvCreate;
    RecentlyViewedProduct.deleteOne = originals.rvDeleteOne;
    SavedIngredient.find = originals.siFind;
    SavedIngredient.findOne = originals.siFindOne;
    SavedIngredient.create = originals.siCreate;
    SavedIngredient.deleteOne = originals.siDeleteOne;
    RecentlyViewedIngredient.find = originals.riFind;
    RecentlyViewedIngredient.findOne = originals.riFindOne;
    RecentlyViewedIngredient.create = originals.riCreate;
    RecentlyViewedIngredient.deleteOne = originals.riDeleteOne;
    SavedIngredientComparison.find = originals.sicFind;
    SavedIngredientComparison.create = originals.sicCreate;
    SavedIngredientComparison.deleteOne = originals.sicDeleteOne;
  }
});
