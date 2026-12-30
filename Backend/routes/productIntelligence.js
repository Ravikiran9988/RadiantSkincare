const express = require('express');
const { isValidId } = require('../db/pgModel');
const auth = require('../middleware/auth');
const { optionalAuth } = require('../middleware/auth');
const logger = require('../utils/logger');
const User = require('../models/User1');
const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const SkincarePlan = require('../models/SkincarePlan');
const HaircarePlan = require('../models/HaircarePlan');
const IngredientRecord = require('../models/IngredientRecord');
const SavedProductItem = require('../models/SavedProductItem');
const SavedIngredientAnalysis = require('../models/SavedIngredientAnalysis');
const SavedProductComparison = require('../models/SavedProductComparison');
const {
  SKINCARE_CATEGORIES,
  HAIRCARE_CATEGORIES,
  getUnifiedCatalog,
  getUnifiedProductById,
  getCatalogSummary,
} = require('../services/productIntelligence/catalogSchema');
const {
  INGREDIENT_KB,
  INGREDIENT_CATEGORIES,
  listIngredientRecords,
  getIngredientRecordById,
} = require('../services/productIntelligence/ingredientKnowledgeBase');
const { analyzeIngredientList } = require('../services/productIntelligence/ingredientAnalyzerService');
const {
  COMPATIBILITY_LEVELS,
  checkIngredientsCompatibility,
  getCompatibilityRulesCatalog,
} = require('../services/productIntelligence/compatibilityRulesEngine');
const {
  PRODUCT_SUITABILITY_LABELS,
  evaluateProductCompatibility,
} = require('../services/productIntelligence/productCompatibilityService');
const { compareProducts } = require('../services/productIntelligence/productComparisonService');
const { findBudgetAlternatives } = require('../services/productIntelligence/budgetAlternativesService');

const router = express.Router();

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

async function getUnifiedIngredients({ includeArchived = false } = {}) {
  const map = new Map(INGREDIENT_KB.map((item) => [item.id, { ...item, archived: false }]));
  try {
    const dbDocs = await IngredientRecord.find({});
    for (const raw of Array.isArray(dbDocs) ? dbDocs : []) {
      const item = toPlain(raw);
      const id = String(item?.id || '').trim().toLowerCase();
      if (!id) continue;
      map.set(id, {
        ...item,
        id,
        archived: Boolean(item.archived || item.status === 'archived'),
      });
    }
  } catch (err) {
    if (!String(err?.message || '').includes('DATABASE_URL environment variable is required')) {
      throw err;
    }
  }
  const all = [...map.values()];
  return includeArchived ? all : all.filter((i) => !i.archived);
}

async function loadOptionalUserSources(req) {
  if (!req.user?.id) return null;
  const [userDoc, skinDoc, hairDoc, skinPlanDoc, hairPlanDoc] = await Promise.all([
    User.findById(req.user.id).select('preferences'),
    SkinProfile.findOne({ userId: req.user.id }),
    HairProfile.findOne({ userId: req.user.id }),
    SkincarePlan.findOne({ userId: req.user.id }),
    HaircarePlan.findOne({ userId: req.user.id }),
  ]);
  return {
    userPreferences: toPlain(userDoc)?.preferences || null,
    skinProfile: toPlain(skinDoc),
    hairProfile: toPlain(hairDoc),
    skincarePlan: toPlain(skinPlanDoc),
    haircarePlan: toPlain(hairPlanDoc),
    explicitExclusions: [],
  };
}

function getCombinedExclusions(sources, extra = []) {
  const list = [
    ...(Array.isArray(sources?.skincarePlan?.preferences?.exclusions) ? sources.skincarePlan.preferences.exclusions : []),
    ...(Array.isArray(sources?.hairProfile?.preferences?.knownSensitivities) ? sources.hairProfile.preferences.knownSensitivities : []),
    ...(Array.isArray(sources?.haircarePlan?.preferences?.knownSensitivities) ? sources.haircarePlan.preferences.knownSensitivities : []),
    ...(Array.isArray(extra) ? extra : []),
  ];
  return [...new Set(list.map((s) => String(s || '').trim()).filter(Boolean))];
}

function parsePagination(query) {
  const pageRaw = query.page !== undefined ? Number(query.page) : 1;
  const limitRaw = query.limit !== undefined ? Number(query.limit) : 18;
  const page = Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1;
  const limit = Number.isInteger(limitRaw) && limitRaw >= 1 && limitRaw <= 60 ? limitRaw : 18;
  return { page, limit };
}

// ---------------------------------------------------------------------------
// PUBLIC / OPTIONAL-AUTH ROUTES (Guests + Profile-Aware Signed-In Users)
// ---------------------------------------------------------------------------

// GET /api/product-intelligence/metadata
router.get('/metadata', async (_req, res) => {
  try {
    const [catalog, unifiedIngredients] = await Promise.all([
      getUnifiedCatalog(),
      getUnifiedIngredients(),
    ]);
    return res.json({
      success: true,
      categories: {
        skincare: SKINCARE_CATEGORIES,
        haircare: HAIRCARE_CATEGORIES,
      },
      ingredientCategories: [...new Set(unifiedIngredients.map((i) => i.category).filter(Boolean))].sort(),
      ingredientCount: unifiedIngredients.length,
      suitabilityLabels: Object.values(PRODUCT_SUITABILITY_LABELS),
      compatibilityLevels: Object.values(COMPATIBILITY_LEVELS),
      compatibilityRuleCount: getCompatibilityRulesCatalog().length,
      catalogSummary: getCatalogSummary(catalog),
      nonCommerceNotice:
        'RadiantSkincare is an educational recommendation platform—never an online store, shopping cart, or checkout service.',
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/metadata failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load product intelligence metadata' });
  }
});

// GET /api/product-intelligence/products
router.get('/products', optionalAuth, async (req, res) => {
  try {
    const {
      q = '',
      domain = 'all',
      category = '',
      skinType = '',
      skinConcern = '',
      hairType = '',
      porosity = '',
      scalpType = '',
      hairConcern = '',
      ingredient = '',
      fragranceFreeOnly = '',
      hasVerifiedPrice = '',
      verificationStatus = '',
      beginnerOnly = '',
      routineTiming = '',
      sort = 'relevance',
    } = req.query || {};

    const validSorts = new Set(['relevance', 'name', 'price_asc', 'price_desc']);
    if (!validSorts.has(String(sort))) {
      return res.status(400).json({ message: 'sort must be one of: relevance, name, price_asc, price_desc' });
    }

    const { page, limit } = parsePagination(req.query || {});
    const catalog = await getUnifiedCatalog();
    const sources = await loadOptionalUserSources(req);

    const qLower = String(q || '').trim().toLowerCase();
    const ingLower = String(ingredient || '').trim().toLowerCase();
    const domLower = String(domain || 'all').trim().toLowerCase();
    const catLower = String(category || '').trim().toLowerCase();
    const verLower = String(verificationStatus || '').trim().toLowerCase();

    let filtered = catalog.filter((item) => {
      if (domLower && domLower !== 'all' && item.domain !== domLower) return false;
      if (catLower && catLower !== 'all' && item.category.toLowerCase() !== catLower && String(item.legacyProductType || '').toLowerCase() !== catLower) {
        return false;
      }
      if (verLower && verLower !== 'all' && item.verificationStatus.toLowerCase() !== verLower) return false;
      if (skinType && skinType !== 'All' && !(item.skinTypes || []).some((s) => s.toLowerCase() === String(skinType).toLowerCase())) {
        return false;
      }
      if (skinConcern && skinConcern !== 'All' && !(item.concerns || []).some((c) => c.toLowerCase() === String(skinConcern).toLowerCase())) {
        return false;
      }
      if (hairType && hairType !== 'All' && !(item.hairTypes || []).some((h) => h.toLowerCase() === String(hairType).toLowerCase())) {
        return false;
      }
      if (porosity && porosity !== 'All' && !(item.porosities || []).some((p) => p.toLowerCase() === String(porosity).toLowerCase())) {
        return false;
      }
      if (scalpType && scalpType !== 'All' && !(item.scalpTypes || []).some((s) => s.toLowerCase() === String(scalpType).toLowerCase())) {
        return false;
      }
      if (hairConcern && hairConcern !== 'All' && (item.domain !== 'haircare' || !(item.concerns || []).some((c) => c.toLowerCase() === String(hairConcern).toLowerCase()))) {
        return false;
      }
      if (ingLower && !(item.keyIngredients || []).some((i) => i.toLowerCase().includes(ingLower))) {
        return false;
      }
      if (String(fragranceFreeOnly) === 'true' && item.claims?.fragranceFree?.value !== true) {
        return false;
      }
      if (String(hasVerifiedPrice) === 'true' && !(typeof item.price === 'number' && item.currency)) {
        return false;
      }
      if (String(beginnerOnly) === 'true' && !item.beginnerFriendly) {
        return false;
      }
      if (routineTiming && routineTiming !== 'All') {
        const timingLower = String(routineTiming).trim().toLowerCase();
        if (!String(item.routineTiming || '').toLowerCase().includes(timingLower)) {
          return false;
        }
      }
      if (qLower) {
        const hay = [
          item.productName,
          item.brand || '',
          item.category,
          item.legacyProductType || '',
          item.description,
          ...(item.keyIngredients || []),
          ...(item.concerns || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    const sortNotices = [];
    if (sort === 'name') {
      filtered.sort((a, b) => a.productName.localeCompare(b.productName));
    } else if (sort === 'price_asc' || sort === 'price_desc') {
      const anyPriced = filtered.some((p) => typeof p.price === 'number' && p.currency);
      if (!anyPriced) {
        sortNotices.push('No verified prices exist in the filtered results; missing prices are never treated as zero.');
      }
      filtered.sort((a, b) => {
        const pa = typeof a.price === 'number' && a.currency ? a.price : null;
        const pb = typeof b.price === 'number' && b.currency ? b.price : null;
        if (pa === null && pb === null) return a.productName.localeCompare(b.productName);
        if (pa === null) return 1;
        if (pb === null) return -1;
        return sort === 'price_asc' ? pa - pb : pb - pa;
      });
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const items = filtered.slice(start, start + limit).map((product) => ({
      ...product,
      profileSuitability: sources ? evaluateProductCompatibility(product, sources) : null,
    }));

    return res.json({
      success: true,
      authenticated: Boolean(sources),
      pagination: { page: safePage, limit, total, totalPages },
      catalogSummary: getCatalogSummary(catalog),
      sortNotices,
      items,
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/products failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to search product catalogue' });
  }
});

// GET /api/product-intelligence/products/:productId
router.get('/products/:productId', optionalAuth, async (req, res) => {
  const productId = String(req.params.productId || '').trim();
  if (!/^[A-Za-z0-9-]{3,40}$/.test(productId)) {
    return res.status(400).json({ message: 'Invalid productId format' });
  }
  try {
    const product = await getUnifiedProductById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found in catalogue' });
    }
    const sources = await loadOptionalUserSources(req);
    const exclusions = getCombinedExclusions(sources);
    const ingredientAnalysis =
      !product.isCompleteRoutine && product.keyIngredients.length > 0
        ? analyzeIngredientList(product.keyIngredients, { domain: product.domain, userExclusions: exclusions })
        : null;
    const compatibility =
      !product.isCompleteRoutine && product.keyIngredients.length >= 2
        ? checkIngredientsCompatibility(product.keyIngredients, {
            userExclusions: exclusions,
            isSensitive:
              sources?.skinProfile?.skinType?.value === 'Sensitive' ||
              sources?.skinProfile?.sensitivity?.value === 'Yes',
          })
        : null;
    const profileSuitability = sources ? evaluateProductCompatibility(product, sources) : null;

    return res.json({
      success: true,
      authenticated: Boolean(sources),
      product,
      ingredientAnalysis,
      compatibility,
      profileSuitability,
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/products/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load product details' });
  }
});

// GET /api/product-intelligence/products/:productId/alternatives
router.get('/products/:productId/alternatives', optionalAuth, async (req, res) => {
  const productId = String(req.params.productId || '').trim();
  if (!/^[A-Za-z0-9-]{3,40}$/.test(productId)) {
    return res.status(400).json({ message: 'Invalid productId format' });
  }
  try {
    const catalog = await getUnifiedCatalog();
    const target = catalog.find((p) => p.productId.toUpperCase() === productId.toUpperCase());
    if (!target) return res.status(404).json({ message: 'Product not found in catalogue' });
    const sources = await loadOptionalUserSources(req);
    return res.json({
      success: true,
      ...findBudgetAlternatives(target, catalog, sources, 6),
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/alternatives failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to find product alternatives' });
  }
});

// GET /api/product-intelligence/ingredients
router.get('/ingredients', async (req, res) => {
  try {
    const { q = '', category = '', domain = 'all', evidenceLevel = '' } = req.query || {};
    const { page, limit } = parsePagination({ page: req.query.page, limit: req.query.limit || 40 });
    const all = await getUnifiedIngredients();
    const qLower = String(q || '').trim().toLowerCase();
    const catLower = String(category || '').trim().toLowerCase();
    const domLower = String(domain || '').trim().toLowerCase();
    const evLower = String(evidenceLevel || '').trim().toLowerCase();

    const list = all.filter((item) => {
      if (catLower && String(item.category || '').toLowerCase() !== catLower) return false;
      if (domLower && domLower !== 'all' && item.domain !== domLower && item.domain !== 'both') return false;
      if (evLower && String(item.evidenceLevel || '').toLowerCase() !== evLower) return false;
      if (qLower) {
        const hay = [item.name, item.category, item.generalFunction, ...(item.aliases || [])]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    return res.json({
      success: true,
      pagination: { page: safePage, limit, total, totalPages },
      categories: [...new Set(all.map((i) => i.category).filter(Boolean))].sort(),
      items: list.slice(start, start + limit),
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load ingredients' });
  }
});

// GET /api/product-intelligence/ingredients/:ingredientId
router.get('/ingredients/:ingredientId', async (req, res) => {
  try {
    const targetId = String(req.params.ingredientId || '').trim().toLowerCase();
    const all = await getUnifiedIngredients();
    const rec = all.find((i) => i.id === targetId) || getIngredientRecordById(targetId);
    if (!rec || rec.archived) return res.status(404).json({ message: 'Ingredient not found in knowledge base' });
    const catalog = await getUnifiedCatalog();
    const terms = [rec.name, ...(Array.isArray(rec.aliases) ? rec.aliases : [])]
      .map((t) => String(t || '').trim().toLowerCase())
      .filter((t) => t.length >= 2);
    const relatedProducts = catalog
      .filter((p) => {
        const list = Array.isArray(p.keyIngredients) ? p.keyIngredients : [];
        return list.some((ing) => {
          const lower = String(ing || '').toLowerCase();
          return terms.some((term) => lower.includes(term) || term.includes(lower));
        });
      })
      .slice(0, 24)
      .map((p) => ({
        productId: p.productId,
        name: p.productName || p.name,
        category: p.category,
        subcategory: p.subcategory || null,
        domain: p.domain,
        productType: p.productType || p.legacyProductType || null,
      }));
    return res.json({ success: true, ingredient: rec, relatedProducts });
  } catch (err) {
    logger.error('GET /api/product-intelligence/ingredients/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load ingredient details' });
  }
});

// POST /api/product-intelligence/ingredients/analyze
router.post('/ingredients/analyze', optionalAuth, async (req, res) => {
  try {
    const { ingredientList, domain = 'both', exclusions = [] } = req.body || {};
    const validDomains = new Set(['skincare', 'haircare', 'both']);
    if (!validDomains.has(domain)) {
      return res.status(400).json({ message: 'domain must be skincare, haircare, or both' });
    }
    const sources = await loadOptionalUserSources(req);
    const mergedExclusions = getCombinedExclusions(
      sources,
      Array.isArray(exclusions) ? exclusions : []
    );
    const result = analyzeIngredientList(ingredientList, {
      domain,
      userExclusions: mergedExclusions,
    });
    if (!result.valid) {
      return res.status(400).json({ message: result.error });
    }
    return res.json({
      success: true,
      authenticated: Boolean(sources),
      analysis: result,
    });
  } catch (err) {
    logger.error('POST /api/product-intelligence/ingredients/analyze failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to analyze ingredient list' });
  }
});

// GET /api/product-intelligence/compatibility-rules
router.get('/compatibility-rules', (_req, res) => {
  return res.json({
    success: true,
    levels: Object.values(COMPATIBILITY_LEVELS),
    rules: getCompatibilityRulesCatalog(),
  });
});

// POST /api/product-intelligence/ingredients/compatibility
router.post('/ingredients/compatibility', optionalAuth, async (req, res) => {
  try {
    const { ingredients, exclusions = [], isSensitive } = req.body || {};
    const sources = await loadOptionalUserSources(req);
    const mergedExclusions = getCombinedExclusions(
      sources,
      Array.isArray(exclusions) ? exclusions : []
    );
    const sensitiveFlag =
      typeof isSensitive === 'boolean'
        ? isSensitive
        : sources?.skinProfile?.skinType?.value === 'Sensitive' ||
          sources?.skinProfile?.sensitivity?.value === 'Yes' ||
          sources?.hairProfile?.scalpType?.value === 'Sensitive';

    const result = checkIngredientsCompatibility(ingredients, {
      userExclusions: mergedExclusions,
      isSensitive: sensitiveFlag,
    });
    if (!result.valid) {
      return res.status(400).json({ message: result.error });
    }
    return res.json({
      success: true,
      authenticated: Boolean(sources),
      compatibility: result,
    });
  } catch (err) {
    logger.error('POST /api/product-intelligence/ingredients/compatibility failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to evaluate ingredient compatibility' });
  }
});

// POST /api/product-intelligence/compare
router.post('/compare', optionalAuth, async (req, res) => {
  try {
    const { productIds } = req.body || {};
    if (!Array.isArray(productIds) || productIds.length < 2 || productIds.length > 4) {
      return res.status(400).json({ message: 'Provide between 2 and 4 productIds to compare.' });
    }
    const uniqueIds = [...new Set(productIds.map((id) => String(id || '').trim().toUpperCase()).filter(Boolean))];
    if (uniqueIds.length < 2) {
      return res.status(400).json({ message: 'Select at least 2 distinct products to compare.' });
    }

    const catalog = await getUnifiedCatalog();
    const products = [];
    const missingIds = [];
    for (const id of uniqueIds) {
      const found = catalog.find((p) => p.productId.toUpperCase() === id);
      if (found) products.push(found);
      else missingIds.push(id);
    }
    if (missingIds.length > 0) {
      return res.status(404).json({ message: `Product(s) not found: ${missingIds.join(', ')}` });
    }

    const sources = await loadOptionalUserSources(req);
    const result = compareProducts(products, sources);
    if (!result.valid) return res.status(400).json({ message: result.error });
    return res.json({ success: true, authenticated: Boolean(sources), comparison: result });
  } catch (err) {
    logger.error('POST /api/product-intelligence/compare failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to compare products' });
  }
});

// ---------------------------------------------------------------------------
// AUTHENTICATED PERSISTENCE ROUTES (Strictly req.user.id)
// ---------------------------------------------------------------------------

router.get('/saved-products', auth, async (req, res) => {
  try {
    const docs = await SavedProductItem.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const catalog = await getUnifiedCatalog();
    const byId = new Map(catalog.map((p) => [p.productId.toUpperCase(), p]));
    const items = docs.map((d) => {
      const plain = toPlain(d);
      const product = byId.get(String(plain.productId).toUpperCase()) || null;
      return {
        id: String(plain._id || ''),
        productId: plain.productId,
        domain: plain.domain,
        note: plain.note || '',
        createdAt: plain.createdAt || null,
        productUnavailable: !product,
        product,
      };
    });
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /saved-products failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load saved products' });
  }
});

router.post('/saved-products', auth, async (req, res) => {
  try {
    const { productId, note = '' } = req.body || {};
    const product = await getUnifiedProductById(String(productId || ''));
    if (!product) {
      return res.status(404).json({ message: 'Product not found in catalogue' });
    }
    const cleanNote = typeof note === 'string' ? note.trim().slice(0, 300) : '';
    const existing = await SavedProductItem.findOne({ userId: req.user.id, productId: product.productId.toUpperCase() });
    if (existing) {
      existing.note = cleanNote;
      await existing.save();
      return res.json({ success: true, alreadySaved: true, item: toPlain(existing), product });
    }
    const created = await SavedProductItem.create({
      userId: req.user.id,
      productId: product.productId.toUpperCase(),
      domain: product.domain,
      note: cleanNote,
    });
    return res.status(201).json({ success: true, alreadySaved: false, item: toPlain(created), product });
  } catch (err) {
    logger.error('POST /saved-products failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save product' });
  }
});

router.delete('/saved-products/:productId', auth, async (req, res) => {
  try {
    const result = await SavedProductItem.deleteOne({
      userId: req.user.id,
      productId: String(req.params.productId || '').trim().toUpperCase(),
    });
    if (!result || result.deletedCount === 0) {
      return res.status(404).json({ message: 'Saved product not found' });
    }
    return res.json({ success: true, message: 'Removed saved product.' });
  } catch (err) {
    logger.error('DELETE /saved-products failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to remove saved product' });
  }
});

router.get('/saved-analyses', auth, async (req, res) => {
  try {
    const docs = await SavedIngredientAnalysis.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({
      success: true,
      items: docs.map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /saved-analyses failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load saved ingredient analyses' });
  }
});

router.post('/saved-analyses', auth, async (req, res) => {
  try {
    const { label = 'Untitled Ingredient Analysis', ingredientList, domain = 'both' } = req.body || {};
    const sources = await loadOptionalUserSources(req);
    const analysis = analyzeIngredientList(ingredientList, {
      domain,
      userExclusions: getCombinedExclusions(sources),
    });
    if (!analysis.valid) return res.status(400).json({ message: analysis.error });

    const rawText = Array.isArray(ingredientList) ? ingredientList.join(', ') : String(ingredientList);
    const created = await SavedIngredientAnalysis.create({
      userId: req.user.id,
      label: typeof label === 'string' && label.trim() ? label.trim().slice(0, 120) : 'Untitled Ingredient Analysis',
      domain: ['skincare', 'haircare', 'both'].includes(domain) ? domain : 'both',
      rawIngredientList: rawText.slice(0, 5000),
      analysisSnapshot: analysis,
    });
    const plain = toPlain(created);
    return res.status(201).json({ success: true, item: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /saved-analyses failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save ingredient analysis' });
  }
});

router.delete('/saved-analyses/:id', auth, async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid analysis id' });
  }
  try {
    const result = await SavedIngredientAnalysis.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!result || result.deletedCount === 0) {
      return res.status(404).json({ message: 'Saved analysis not found' });
    }
    return res.json({ success: true, message: 'Deleted saved analysis.' });
  } catch (err) {
    logger.error('DELETE /saved-analyses failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete saved analysis' });
  }
});

router.get('/saved-comparisons', auth, async (req, res) => {
  try {
    const docs = await SavedProductComparison.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({
      success: true,
      items: docs.map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /saved-comparisons failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load saved comparisons' });
  }
});

router.post('/saved-comparisons', auth, async (req, res) => {
  try {
    const { label = 'Product Comparison', productIds } = req.body || {};
    if (!Array.isArray(productIds) || productIds.length < 2 || productIds.length > 4) {
      return res.status(400).json({ message: 'Provide between 2 and 4 productIds to save a comparison.' });
    }
    const uniqueIds = [...new Set(productIds.map((id) => String(id || '').trim().toUpperCase()).filter(Boolean))];
    if (uniqueIds.length < 2) {
      return res.status(400).json({ message: 'Select at least 2 distinct products.' });
    }
    const catalog = await getUnifiedCatalog();
    const matched = uniqueIds.map((id) => catalog.find((p) => p.productId.toUpperCase() === id)).filter(Boolean);
    if (matched.length !== uniqueIds.length) {
      return res.status(404).json({ message: 'One or more products were not found in the catalogue.' });
    }
    const domains = [...new Set(matched.map((m) => m.domain))];
    const created = await SavedProductComparison.create({
      userId: req.user.id,
      label: typeof label === 'string' && label.trim() ? label.trim().slice(0, 120) : 'Product Comparison',
      productIds: uniqueIds,
      domain: domains.length === 1 ? domains[0] : 'mixed',
    });
    const plain = toPlain(created);
    return res.status(201).json({ success: true, item: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /saved-comparisons failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save comparison' });
  }
});

router.delete('/saved-comparisons/:id', auth, async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid comparison id' });
  }
  try {
    const result = await SavedProductComparison.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!result || result.deletedCount === 0) {
      return res.status(404).json({ message: 'Saved comparison not found' });
    }
    return res.json({ success: true, message: 'Deleted saved comparison.' });
  } catch (err) {
    logger.error('DELETE /saved-comparisons failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete saved comparison' });
  }
});

module.exports = router;
