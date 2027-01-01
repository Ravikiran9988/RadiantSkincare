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
const SavedIngredient = require('../models/SavedIngredient');
const RecentlyViewedIngredient = require('../models/RecentlyViewedIngredient');
const SavedIngredientComparison = require('../models/SavedIngredientComparison');
const SavedProductComparison = require('../models/SavedProductComparison');
const RecentlyViewedProduct = require('../models/RecentlyViewedProduct');
const UserContentPreference = require('../models/UserContentPreference');
const { getRelatedContentForIngredient } = require('../services/engagement/contentCatalogService');
const { LEARNING_COURSES } = require('../data/learning');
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
  INGREDIENT_FUNCTIONS,
  INGREDIENT_TYPES,
  FEATURED_SPOTLIGHT_IDS,
  EVIDENCE_LEVEL_META,
  getEvidenceMeta,
  getIngredientStats,
  listIngredientRecords,
  getIngredientRecordById,
} = require('../services/productIntelligence/ingredientKnowledgeBase');
const {
  getCachedIngredients,
  setCachedIngredients,
} = require('../services/productIntelligence/ingredientCatalogCache');
const { compareIngredients } = require('../services/productIntelligence/ingredientComparisonService');
const {
  analyzeIngredientList,
  matchIngredientToken,
} = require('../services/productIntelligence/ingredientAnalyzerService');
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
  let all = !includeArchived ? getCachedIngredients() : null;
  if (!all) {
    const map = new Map(INGREDIENT_KB.map((item) => [item.id, { ...item, archived: false }]));
    try {
      const dbDocs = await IngredientRecord.find({});
      for (const raw of Array.isArray(dbDocs) ? dbDocs : []) {
        const item = toPlain(raw);
        const id = String(item?.id || '').trim().toLowerCase();
        if (!id) continue;
        const base = map.get(id) || {};
        map.set(id, {
          ...base,
          ...item,
          id,
          evidenceLevel: item.evidenceLevel || base.evidenceLevel || 'insufficient_information',
          archived: Boolean(item.archived || item.status === 'archived'),
        });
      }
    } catch (err) {
      if (!String(err?.message || '').includes('DATABASE_URL environment variable is required')) {
        throw err;
      }
    }
    const merged = [...map.values()];
    if (!includeArchived) {
      all = merged.filter((i) => !i.archived);
      setCachedIngredients(all);
    } else {
      return merged;
    }
  }
  return all;
}

function getIngredientProductRelationship(product, matchedRawName) {
  const fullList = Array.isArray(product?.fullIngredientList) ? product.fullIngredientList : [];
  if (fullList.length > 0 && fullList.some((x) => String(x).toLowerCase() === String(matchedRawName).toLowerCase())) {
    return 'verified_complete_inci';
  }
  if (product?.verificationStatus === 'verified') {
    return 'verified_key_ingredient';
  }
  return 'catalog_declared_ingredient';
}

async function loadOptionalUserSources(req) {
  if (!req.user?.id) return null;
  const [userDoc, skinDoc, hairDoc, skinPlanDoc, hairPlanDoc, contentPrefDoc] = await Promise.all([
    User.findById(req.user.id).select('preferences'),
    SkinProfile.findOne({ userId: req.user.id }),
    HairProfile.findOne({ userId: req.user.id }),
    SkincarePlan.findOne({ userId: req.user.id }),
    HaircarePlan.findOne({ userId: req.user.id }),
    (async () => {
      try {
        return await UserContentPreference.findOne({ userId: req.user.id });
      } catch {
        return null;
      }
    })(),
  ]);
  const ingPrefs = toPlain(contentPrefDoc)?.ingredientPreferences || {};
  const explicitExclusions = [
    ...(Array.isArray(ingPrefs.avoidIngredients) ? ingPrefs.avoidIngredients : []),
    ...(Array.isArray(ingPrefs.previouslyIrritating) ? ingPrefs.previouslyIrritating : []),
  ];
  return {
    userPreferences: toPlain(userDoc)?.preferences || null,
    skinProfile: toPlain(skinDoc),
    hairProfile: toPlain(hairDoc),
    skincarePlan: toPlain(skinPlanDoc),
    haircarePlan: toPlain(hairPlanDoc),
    ingredientPreferences: {
      avoidIngredients: Array.isArray(ingPrefs.avoidIngredients) ? ingPrefs.avoidIngredients : [],
      preferredIngredients: Array.isArray(ingPrefs.preferredIngredients) ? ingPrefs.preferredIngredients : [],
      previouslyIrritating: Array.isArray(ingPrefs.previouslyIrritating) ? ingPrefs.previouslyIrritating : [],
    },
    explicitExclusions: [...new Set(explicitExclusions.map((s) => String(s || '').trim()).filter(Boolean))],
  };
}

function getCombinedExclusions(sources, extra = []) {
  const list = [
    ...(Array.isArray(sources?.skincarePlan?.preferences?.exclusions) ? sources.skincarePlan.preferences.exclusions : []),
    ...(Array.isArray(sources?.hairProfile?.preferences?.knownSensitivities) ? sources.hairProfile.preferences.knownSensitivities : []),
    ...(Array.isArray(sources?.haircarePlan?.preferences?.knownSensitivities) ? sources.haircarePlan.preferences.knownSensitivities : []),
    ...(Array.isArray(sources?.explicitExclusions) ? sources.explicitExclusions : []),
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
    const catalogSummary = getCatalogSummary(catalog);
    return res.json({
      success: true,
      categories: {
        skincare: SKINCARE_CATEGORIES,
        haircare: HAIRCARE_CATEGORIES,
      },
      subcategoriesByDomain: catalogSummary.subcategoriesByDomain,
      textures: catalogSummary.textures,
      routineTimings: catalogSummary.routineTimings,
      topIngredients: catalogSummary.topIngredients,
      ingredientCategories: [...new Set(unifiedIngredients.map((i) => i.category).filter(Boolean))].sort(),
      ingredientCount: unifiedIngredients.length,
      suitabilityLabels: Object.values(PRODUCT_SUITABILITY_LABELS),
      compatibilityLevels: Object.values(COMPATIBILITY_LEVELS),
      compatibilityRuleCount: getCompatibilityRulesCatalog().length,
      catalogSummary,
      nonCommerceNotice:
        'RadiantSkincare is an educational recommendation platform—never an online store, shopping cart, or checkout service.',
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/metadata failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load product intelligence metadata' });
  }
});

const SUITABILITY_SORT_RANK = {
  [PRODUCT_SUITABILITY_LABELS.GOOD_MATCH]: 0,
  [PRODUCT_SUITABILITY_LABELS.POSSIBLE_MATCH]: 1,
  [PRODUCT_SUITABILITY_LABELS.USE_WITH_CARE]: 2,
  [PRODUCT_SUITABILITY_LABELS.INSUFFICIENT_INFO]: 3,
  [PRODUCT_SUITABILITY_LABELS.NOT_RECOMMENDED]: 4,
};

function hasUsableProfileSignals(sources) {
  if (!sources) return false;
  const skinVal = sources.skinProfile?.skinType?.value;
  const skinConcerns = Array.isArray(sources.skinProfile?.concerns) ? sources.skinProfile.concerns : [];
  const hairVal = sources.hairProfile?.hairType?.value;
  const scalpVal = sources.hairProfile?.scalpType?.value;
  const hairConcerns = Array.isArray(sources.hairProfile?.concerns) ? sources.hairProfile.concerns : [];
  return (
    (skinVal && skinVal !== 'Unknown' && skinVal !== 'Uncertain') ||
    skinConcerns.length > 0 ||
    (hairVal && hairVal !== 'Unknown') ||
    (scalpVal && scalpVal !== 'Unknown') ||
    hairConcerns.length > 0
  );
}

// GET /api/product-intelligence/products
router.get('/products', optionalAuth, async (req, res) => {
  try {
    const {
      q = '',
      domain = 'all',
      collection = '',
      category = '',
      subcategory = '',
      texture = '',
      formulationType = '',
      skinType = '',
      skinConcern = '',
      hairType = '',
      porosity = '',
      scalpType = '',
      hairConcern = '',
      ingredient = '',
      fragranceFreeOnly = '',
      minimalIngredientOnly = '',
      hasVerifiedPrice = '',
      verificationStatus = '',
      beginnerOnly = '',
      routineTiming = '',
      sort = 'relevance',
    } = req.query || {};

    const validSorts = new Set([
      'relevance',
      'recommended',
      'name',
      'newest',
      'category',
      'suitability',
      'price_asc',
      'price_desc',
    ]);
    if (!validSorts.has(String(sort))) {
      return res.status(400).json({
        message:
          'sort must be one of: relevance, recommended, name, newest, category, suitability, price_asc, price_desc',
      });
    }

    const { page, limit } = parsePagination(req.query || {});
    const catalog = await getUnifiedCatalog();
    const sources = await loadOptionalUserSources(req);

    const qLower = String(q || '').trim().toLowerCase();
    const ingLower = String(ingredient || '').trim().toLowerCase();
    const domLower = String(domain || 'all').trim().toLowerCase();
    const colLower = String(collection || '').trim().toLowerCase();
    const catLower = String(category || '').trim().toLowerCase();
    const subLower = String(subcategory || '').trim().toLowerCase();
    const texLower = String(texture || '').trim().toLowerCase();
    const formLower = String(formulationType || '').trim().toLowerCase();
    const verLower = String(verificationStatus || '').trim().toLowerCase();

    let filtered = catalog.filter((item) => {
      if (domLower === 'essentials' || colLower === 'everyday_essentials') {
        if (!item.isEverydayEssential) return false;
      } else if (domLower && domLower !== 'all' && item.domain !== domLower) {
        return false;
      }
      if (colLower && colLower !== 'all' && colLower !== 'everyday_essentials' && String(item.collection || '').toLowerCase() !== colLower) {
        return false;
      }
      if (catLower && catLower !== 'all' && item.category.toLowerCase() !== catLower && String(item.legacyProductType || '').toLowerCase() !== catLower) {
        return false;
      }
      if (subLower && subLower !== 'all' && String(item.subcategory || '').toLowerCase() !== subLower) {
        return false;
      }
      if (texLower && texLower !== 'all' && String(item.texture || '').toLowerCase() !== texLower) {
        return false;
      }
      if (formLower && formLower !== 'all' && !String(item.formulationType || '').toLowerCase().includes(formLower)) {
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
      if (ingLower) {
        const ings = [...(item.keyIngredients || []), ...(item.fullIngredientList || [])];
        if (!ings.some((i) => i.toLowerCase().includes(ingLower))) return false;
      }
      if (String(fragranceFreeOnly) === 'true' && item.claims?.fragranceFree?.value !== true) {
        return false;
      }
      if (String(minimalIngredientOnly) === 'true') {
        const ingredientCount = Array.isArray(item.fullIngredientList) ? item.fullIngredientList.length : (item.keyIngredients || []).length;
        if (ingredientCount > 10) return false;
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
          item.productId,
          item.productName,
          item.brand || '',
          item.category,
          item.subcategory || '',
          item.formulationType || '',
          item.texture || '',
          item.legacyProductType || '',
          item.description,
          item.intendedPurpose || '',
          ...(item.keyIngredients || []),
          ...(item.concerns || []),
          ...(item.skinTypes || []),
          ...(item.hairTypes || []),
          ...(item.scalpTypes || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    const sortNotices = [];
    const computeSuitabilityForItem = (item) => (sources ? evaluateProductCompatibility(item, sources) : null);

    if (sort === 'name') {
      filtered.sort((a, b) => a.productName.localeCompare(b.productName));
    } else if (sort === 'category') {
      filtered.sort(
        (a, b) =>
          a.domain.localeCompare(b.domain) ||
          a.category.localeCompare(b.category) ||
          a.productName.localeCompare(b.productName)
      );
    } else if (sort === 'newest') {
      filtered.sort((a, b) => {
        const ta = Date.parse(a.lastVerifiedAt || '') || 0;
        const tb = Date.parse(b.lastVerifiedAt || '') || 0;
        if (tb !== ta) return tb - ta;
        return String(b.productId).localeCompare(String(a.productId));
      });
    } else if (sort === 'recommended' || sort === 'suitability') {
      if (!sources || !hasUsableProfileSignals(sources)) {
        sortNotices.push(
          'No completed skin or hair profile was found yet; showing beginner-friendly gentle staples first without inventing suitability rankings.'
        );
        filtered.sort(
          (a, b) => Number(Boolean(b.beginnerFriendly)) - Number(Boolean(a.beginnerFriendly))
        );
      } else {
        const suitCache = new Map();
        for (const item of filtered) {
          suitCache.set(item.productId, computeSuitabilityForItem(item));
        }
        filtered.sort((a, b) => {
          const sa = suitCache.get(a.productId);
          const sb = suitCache.get(b.productId);
          const ra = SUITABILITY_SORT_RANK[sa?.suitability] ?? 3;
          const rb = SUITABILITY_SORT_RANK[sb?.suitability] ?? 3;
          if (ra !== rb) return ra - rb;
          return Number(Boolean(b.beginnerFriendly)) - Number(Boolean(a.beginnerFriendly));
        });
      }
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
      profileSuitability: computeSuitabilityForItem(product),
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

// GET /api/product-intelligence/recommendations
router.get('/recommendations', optionalAuth, async (req, res) => {
  try {
    const {
      domain = 'all',
      category = '',
      skinType = '',
      skinConcern = '',
      hairType = '',
      porosity = '',
      scalpType = '',
      hairConcern = '',
      fragranceFreeOnly = '',
      limit = 6,
    } = req.query || {};

    const perGroupLimit = Math.min(12, Math.max(1, Number(limit) || 6));
    const catalog = await getUnifiedCatalog();
    const dbSources = await loadOptionalUserSources(req);

    // Optional manual fallback overrides when visitor or incomplete profile supplies manual criteria
    const manualSources = {
      userPreferences: dbSources?.userPreferences || null,
      skinProfile: dbSources?.skinProfile || (skinType || skinConcern
        ? {
            skinType: skinType ? { value: skinType, origin: 'self_reported' } : undefined,
            concerns: skinConcern ? [{ value: skinConcern }] : [],
          }
        : null),
      hairProfile: dbSources?.hairProfile || (hairType || porosity || scalpType || hairConcern
        ? {
            hairType: hairType ? { value: hairType, origin: 'self_reported' } : undefined,
            porosity: porosity ? { value: porosity, origin: 'self_reported' } : undefined,
            scalpType: scalpType ? { value: scalpType, origin: 'self_reported' } : undefined,
            concerns: hairConcern ? [{ value: hairConcern }] : [],
            preferences: fragranceFreeOnly === 'true' ? { fragrancePreference: 'fragrance_free' } : {},
          }
        : null),
      skincarePlan: dbSources?.skincarePlan || null,
      haircarePlan: dbSources?.haircarePlan || null,
      explicitExclusions: [],
    };
    if (fragranceFreeOnly === 'true') {
      manualSources.userPreferences = {
        ...(manualSources.userPreferences || {}),
        fragrancePreference: 'fragrance_free',
      };
    }

    const skinReady = Boolean(
      (manualSources.skinProfile?.skinType?.value && manualSources.skinProfile.skinType.value !== 'Uncertain') ||
      (Array.isArray(manualSources.skinProfile?.concerns) && manualSources.skinProfile.concerns.length > 0)
    );
    const hairReady = Boolean(
      (manualSources.hairProfile?.hairType?.value && manualSources.hairProfile.hairType.value !== 'Unknown') ||
      (manualSources.hairProfile?.scalpType?.value && manualSources.hairProfile.scalpType.value !== 'Unknown') ||
      (Array.isArray(manualSources.hairProfile?.concerns) && manualSources.hairProfile.concerns.length > 0)
    );

    const domLower = String(domain || 'all').trim().toLowerCase();
    const catLower = String(category || '').trim().toLowerCase();
    const candidates = catalog.filter((p) => {
      if (domLower === 'essentials') {
        if (!p.isEverydayEssential) return false;
      } else if (domLower !== 'all' && p.domain !== domLower) {
        return false;
      }
      if (catLower && catLower !== 'all' && p.category.toLowerCase() !== catLower) return false;
      return true;
    });

    const groups = {
      goodMatches: [],
      possibleMatches: [],
      useWithCare: [],
      notRecommended: [],
      insufficientInfo: [],
    };

    for (const product of candidates) {
      const domainReady = product.domain === 'haircare' ? hairReady : skinReady;
      const evalRes = domainReady
        ? evaluateProductCompatibility(product, manualSources)
        : {
            suitability: PRODUCT_SUITABILITY_LABELS.INSUFFICIENT_INFO,
            domain: product.domain,
            reasons: [
              product.domain === 'haircare'
                ? 'Complete your Hair Profile or use manual Hair filters for personalized haircare matches.'
                : 'Complete your Skin Profile or use manual Skin filters for personalized skincare matches.',
            ],
            cautions: ['Always check the full product packaging and patch test new items.'],
            missingInformation: product.unavailableFields || [],
            profileInputsUsed: [],
          };

      const entry = { product, evaluation: evalRes };
      if (evalRes?.suitability === PRODUCT_SUITABILITY_LABELS.GOOD_MATCH) groups.goodMatches.push(entry);
      else if (evalRes?.suitability === PRODUCT_SUITABILITY_LABELS.POSSIBLE_MATCH) groups.possibleMatches.push(entry);
      else if (evalRes?.suitability === PRODUCT_SUITABILITY_LABELS.USE_WITH_CARE) groups.useWithCare.push(entry);
      else if (String(evalRes?.suitability || '').startsWith('Not recommended')) groups.notRecommended.push(entry);
      else groups.insufficientInfo.push(entry);
    }

    const counts = {
      goodMatches: groups.goodMatches.length,
      possibleMatches: groups.possibleMatches.length,
      useWithCare: groups.useWithCare.length,
      notRecommended: groups.notRecommended.length,
      insufficientInfo: groups.insufficientInfo.length,
    };

    return res.json({
      success: true,
      authenticated: Boolean(dbSources),
      profileCompleteness: {
        authenticated: Boolean(dbSources),
        skincareReady: skinReady,
        haircareReady: hairReady,
        hasAnyProfile: skinReady || hairReady,
      },
      counts,
      groups: {
        goodMatches: groups.goodMatches.slice(0, perGroupLimit),
        possibleMatches: groups.possibleMatches.slice(0, perGroupLimit),
        useWithCare: groups.useWithCare.slice(0, perGroupLimit),
        notRecommended: groups.notRecommended.slice(0, perGroupLimit),
        insufficientInfo: groups.insufficientInfo.slice(0, perGroupLimit),
      },
      notices: [
        'Recommendations use transparent rule matching across your skin profile (for skincare) and separate hair profile (for haircare)—never fabricated percentage scores.',
        'Cosmetic educational guidance only; seek professional medical evaluation for persistent skin or scalp concerns.',
      ],
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/recommendations failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate product recommendations' });
  }
});

// GET /api/product-intelligence/products/:productId
router.get('/products/:productId', optionalAuth, async (req, res) => {
  const productId = String(req.params.productId || '').trim();
  if (!/^[A-Za-z0-9-]{3,40}$/.test(productId)) {
    return res.status(400).json({ message: 'Invalid productId format' });
  }
  try {
    const [product, unifiedIngredients] = await Promise.all([
      getUnifiedProductById(productId),
      getUnifiedIngredients().catch(() => INGREDIENT_KB),
    ]);
    if (!product) {
      return res.status(404).json({ message: 'Product not found in catalogue' });
    }
    const kbMap = new Map(unifiedIngredients.map((i) => [String(i.id).toLowerCase(), i]));
    const sources = await loadOptionalUserSources(req);
    const exclusions = getCombinedExclusions(sources);
    const ingredientAnalysis =
      !product.isCompleteRoutine && product.keyIngredients.length > 0
        ? analyzeIngredientList(product.keyIngredients, { domain: product.domain, userExclusions: exclusions })
        : null;
    const ingredientLinks = !product.isCompleteRoutine
      ? (product.keyIngredients || []).map((rawName) => {
          const match = matchIngredientToken(rawName);
          const rec = match?.ingredient?.id ? kbMap.get(String(match.ingredient.id).toLowerCase()) || match.ingredient : null;
          if (rec && match?.status === 'recognized') {
            const relationshipType = getIngredientProductRelationship(product, rawName);
            return {
              rawName,
              recognized: true,
              status: 'recognized',
              relationshipType,
              id: rec.id,
              slug: rec.id,
              name: rec.name,
              inciName: rec.inciName || rec.name,
              category: rec.category || null,
              generalFunction: rec.simpleExplanation || rec.generalFunction || null,
              precautions: Array.isArray(rec.precautions) ? rec.precautions : rec.precautions ? [rec.precautions] : [],
              evidenceLevel: rec.evidenceLevel || null,
              evidenceLabel: getEvidenceMeta(rec.evidenceLevel).label,
            };
          }
          return {
            rawName,
            recognized: false,
            relationshipType: 'unverified_or_unknown',
            status: match?.status || 'unknown',
            id: null,
            slug: null,
            name: rawName,
            category: null,
            generalFunction: null,
            precautions: [],
            note:
              match?.reason ||
              'Not present in the current curated ingredient knowledge base—details are never invented.',
          };
        })
      : [];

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
      ingredientLinks,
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

// GET /api/product-intelligence/ingredients/metadata
router.get('/ingredients/metadata', async (_req, res) => {
  try {
    const [all, catalog] = await Promise.all([
      getUnifiedIngredients(),
      getUnifiedCatalog(),
    ]);
    const stats = getIngredientStats(all);
    let totalMatchedKeyLinks = 0;
    const productsWithLinks = new Set();
    const ingredientsWithProducts = new Set();

    for (const p of catalog) {
      if (p.isCompleteRoutine) continue;
      for (const raw of p.keyIngredients || []) {
        const m = matchIngredientToken(raw);
        if (m?.status === 'recognized' && m.ingredient?.id) {
          totalMatchedKeyLinks += 1;
          productsWithLinks.add(p.productId);
          ingredientsWithProducts.add(m.ingredient.id);
        }
      }
    }

    const byId = new Map(all.map((i) => [i.id, i]));
    const featuredSpotlights = FEATURED_SPOTLIGHT_IDS.map((id) => byId.get(id))
      .filter(Boolean)
      .map((i) => ({
        id: i.id,
        name: i.name,
        inciName: i.inciName || i.name,
        category: i.category,
        domain: i.domain,
        simpleExplanation: i.simpleExplanation || i.generalFunction,
        evidenceLevel: i.evidenceLevel,
        evidenceLabel: getEvidenceMeta(i.evidenceLevel).label,
      }));

    return res.json({
      success: true,
      stats,
      categories: [...new Set(all.map((i) => i.category).filter(Boolean))].sort(),
      functions: [...new Set(all.flatMap((i) => i.cosmeticFunctions || []).filter(Boolean))].sort(),
      ingredientTypes: [...new Set(all.map((i) => i.ingredientType).filter(Boolean))].sort(),
      evidenceMeta: EVIDENCE_LEVEL_META,
      featuredSpotlights,
      productLinkStats: {
        totalMatchedKeyLinks,
        productsCovered: productsWithLinks.size,
        ingredientsLinkedToProducts: ingredientsWithProducts.size,
      },
      nonMedicalNotice:
        'Cosmetic ingredient education only—not medical diagnosis, clinical approval, or concentration disclosure.',
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/ingredients/metadata failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load ingredient metadata' });
  }
});

// GET /api/product-intelligence/ingredients
router.get('/ingredients', async (req, res) => {
  try {
    const {
      q = '',
      category = '',
      domain = 'all',
      evidenceLevel = '',
      fn = '',
      ingredientType = '',
      skinType = '',
      hairType = '',
      scalpType = '',
      hasCaution = '',
      sort = 'relevance',
    } = req.query || {};
    const validSorts = new Set(['relevance', 'name', 'category', 'recently_reviewed', 'evidence']);
    if (!validSorts.has(String(sort))) {
      return res.status(400).json({
        message: 'sort must be one of: relevance, name, category, recently_reviewed, evidence',
      });
    }

    const { page, limit } = parsePagination({ page: req.query.page, limit: req.query.limit || 24 });
    const all = await getUnifiedIngredients();
    const stats = getIngredientStats(all);

    const qLower = String(q || '').trim().toLowerCase();
    const catLower = String(category || '').trim().toLowerCase();
    const domLower = String(domain || '').trim().toLowerCase();
    const evLower = String(evidenceLevel || '').trim().toLowerCase();
    const fnLower = String(fn || '').trim().toLowerCase();
    const typeLower = String(ingredientType || '').trim().toLowerCase();
    const skinLower = String(skinType || '').trim().toLowerCase();
    const hairLower = String(hairType || '').trim().toLowerCase();
    const scalpLower = String(scalpType || '').trim().toLowerCase();
    const cautionFilter =
      hasCaution === 'true' ? true : hasCaution === 'false' ? false : null;

    let list = all
      .filter((item) => {
        if (catLower && String(item.category || '').toLowerCase() !== catLower) return false;
        if (domLower && domLower !== 'all') {
          if (domLower === 'both') {
            if (item.domain !== 'both') return false;
          } else if (item.domain !== domLower && item.domain !== 'both') {
            return false;
          }
        }
        if (evLower && String(item.evidenceLevel || '').toLowerCase() !== evLower) return false;
        if (
          fnLower &&
          !(item.cosmeticFunctions || []).some((f) => String(f).toLowerCase().includes(fnLower))
        ) {
          return false;
        }
        if (typeLower && String(item.ingredientType || '').toLowerCase() !== typeLower) return false;
        if (skinLower) {
          if (item.domain === 'haircare') return false;
          const stList = (item.skinTypeConsiderations || []).map((s) => String(s).toLowerCase());
          if (stList.length > 0 && !stList.some((s) => s.includes(skinLower) || s.includes('all skin'))) {
            return false;
          }
        }
        if (hairLower) {
          if (item.domain === 'skincare') return false;
          const htList = (item.hairTypeConsiderations || []).map((s) => String(s).toLowerCase());
          if (htList.length > 0 && !htList.some((s) => s.includes(hairLower) || s.includes('all hair'))) {
            return false;
          }
        }
        if (scalpLower) {
          if (item.domain === 'skincare') return false;
          if (!item.scalpRelevance && !(item.scalpTypeConsiderations || []).length) return false;
        }
        if (cautionFilter === true && !item.requiresCautionForSensitive && !(item.precautions || []).length) {
          return false;
        }
        if (cautionFilter === false && item.requiresCautionForSensitive) return false;
        if (qLower) {
          const hay = [
            item.name,
            item.inciName,
            item.category,
            item.subcategory,
            item.simpleExplanation,
            item.generalFunction,
            ...(item.aliases || []),
            ...(item.commonNames || []),
            ...(item.cosmeticFunctions || []),
            ...(item.commonUses || []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(qLower)) return false;
        }
        return true;
      })
      .map((item) => ({
        ...item,
        evidenceLabel: getEvidenceMeta(item.evidenceLevel).label,
        evidenceShortLabel: getEvidenceMeta(item.evidenceLevel).shortLabel,
      }));

    const evRank = {
      established_cosmetic: 0,
      supported_by_research: 1,
      common_practice: 2,
      limited_or_uncertain: 3,
      insufficient_information: 4,
    };

    if (sort === 'name') {
      list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    } else if (sort === 'category') {
      list.sort(
        (a, b) =>
          String(a.category).localeCompare(String(b.category)) ||
          String(a.name).localeCompare(String(b.name))
      );
    } else if (sort === 'recently_reviewed') {
      list.sort((a, b) => String(b.lastReviewedAt || '').localeCompare(String(a.lastReviewedAt || '')));
    } else if (sort === 'evidence') {
      list.sort(
        (a, b) =>
          (evRank[a.evidenceLevel] ?? 9) - (evRank[b.evidenceLevel] ?? 9) ||
          String(a.name).localeCompare(String(b.name))
      );
    } else if (qLower) {
      list.sort((a, b) => {
        const aExact =
          String(a.name || '').toLowerCase() === qLower ||
          String(a.inciName || '').toLowerCase() === qLower ||
          (a.aliases || []).some((al) => String(al).toLowerCase() === qLower)
            ? 0
            : String(a.name || '').toLowerCase().startsWith(qLower)
              ? 1
              : 2;
        const bExact =
          String(b.name || '').toLowerCase() === qLower ||
          String(b.inciName || '').toLowerCase() === qLower ||
          (b.aliases || []).some((al) => String(al).toLowerCase() === qLower)
            ? 0
            : String(b.name || '').toLowerCase().startsWith(qLower)
              ? 1
              : 2;
        return aExact - bExact || String(a.name).localeCompare(String(b.name));
      });
    } else {
      list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    return res.json({
      success: true,
      pagination: { page: safePage, limit, total, totalPages },
      stats,
      categories: [...new Set(all.map((i) => i.category).filter(Boolean))].sort(),
      functions: [...new Set(all.flatMap((i) => i.cosmeticFunctions || []).filter(Boolean))].sort(),
      ingredientTypes: [...new Set(all.map((i) => i.ingredientType).filter(Boolean))].sort(),
      items: list.slice(start, start + limit),
    });
  } catch (err) {
    logger.error('GET /api/product-intelligence/ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load ingredients' });
  }
});

// POST /api/product-intelligence/ingredients/compare
router.post('/ingredients/compare', async (req, res) => {
  try {
    const rawIds = req.body?.ingredientIds;
    if (!Array.isArray(rawIds) || rawIds.length < 2 || rawIds.length > 4) {
      return res.status(400).json({ message: 'Provide between 2 and 4 ingredientIds to compare.' });
    }
    const uniqueIds = [...new Set(rawIds.map((x) => String(x || '').trim().toLowerCase()).filter(Boolean))];
    if (uniqueIds.length < 2) {
      return res.status(400).json({ message: 'Select at least 2 distinct ingredients.' });
    }
    const [all, catalog] = await Promise.all([getUnifiedIngredients(), getUnifiedCatalog()]);
    const byId = new Map(all.map((i) => [i.id, i]));
    const selected = [];
    const missing = [];
    for (const id of uniqueIds) {
      const hit = byId.get(id);
      if (hit) selected.push(hit);
      else missing.push(id);
    }
    if (missing.length > 0) {
      return res.status(404).json({ message: `Ingredient(s) not found: ${missing.join(', ')}` });
    }
    return res.json({ success: true, comparison: compareIngredients(selected, catalog) });
  } catch (err) {
    logger.error('POST /api/product-intelligence/ingredients/compare failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to compare ingredients' });
  }
});

function editDistance(a, b, maxDist = 2) {
  const s1 = String(a || '');
  const s2 = String(b || '');
  if (Math.abs(s1.length - s2.length) > maxDist) return maxDist + 1;
  const dp = Array.from({ length: s1.length + 1 }, () => new Array(s2.length + 1).fill(0));
  for (let i = 0; i <= s1.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= s2.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= s1.length; i += 1) {
    let rowMin = maxDist + 1;
    for (let j = 1; j <= s2.length; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (dp[i][j] < rowMin) rowMin = dp[i][j];
    }
    if (rowMin > maxDist) return maxDist + 1;
  }
  return dp[s1.length][s2.length];
}

// GET /api/product-intelligence/ingredients/suggest?q= (typo-tolerant suggestions)
router.get('/ingredients/suggest', async (req, res) => {
  try {
    const q = String(req.query.q || '').trim().toLowerCase();
    if (q.length < 2) return res.json({ success: true, suggestions: [] });
    const all = await getUnifiedIngredients();
    const scored = [];
    for (const ing of all) {
      if (ing.archived) continue;
      const names = [ing.name, ing.inciName, ...(ing.aliases || [])].filter(Boolean).map((n) => String(n).toLowerCase());
      let best = 0;
      for (const n of names) {
        if (n.startsWith(q)) best = Math.max(best, 100 - Math.min(n.length, 40));
        else if (n.includes(q)) best = Math.max(best, 70);
        else if (q.length >= 4) {
          const dist = editDistance(q, n.slice(0, Math.max(q.length + 1, n.length)), 2);
          if (dist <= 2) best = Math.max(best, 55 - dist * 12);
        }
      }
      if (best > 0) scored.push({ id: ing.id, name: ing.name, inciName: ing.inciName || ing.name, category: ing.category, domain: ing.domain, score: best });
    }
    scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    return res.json({ success: true, suggestions: scored.slice(0, 8) });
  } catch (err) {
    logger.error('GET /api/product-intelligence/ingredients/suggest failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate ingredient suggestions' });
  }
});

// GET & PUT /api/product-intelligence/ingredient-preferences (private, req.user.id)
router.get('/ingredient-preferences', auth, async (req, res) => {
  try {
    const doc = await UserContentPreference.findOne({ userId: req.user.id });
    const plain = toPlain(doc) || {};
    return res.json({
      success: true,
      preferences: {
        avoidedIngredients: Array.isArray(plain.avoidedIngredients) ? plain.avoidedIngredients : [],
        preferredIngredients: Array.isArray(plain.preferredIngredients) ? plain.preferredIngredients : [],
        irritatingIngredients: Array.isArray(plain.irritatingIngredients) ? plain.irritatingIngredients : [],
        ingredientNotes: plain.ingredientNotes && typeof plain.ingredientNotes === 'object' ? plain.ingredientNotes : {},
      },
    });
  } catch (err) {
    logger.error('GET /ingredient-preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load ingredient preferences' });
  }
});

router.put('/ingredient-preferences', auth, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const sanitizeList = (arr) =>
      Array.isArray(arr)
        ? [...new Set(arr.map((s) => String(s || '').trim().toLowerCase().slice(0, 80)).filter(Boolean))].slice(0, 50)
        : [];
    const update = {};
    if (body.avoidedIngredients !== undefined) update.avoidedIngredients = sanitizeList(body.avoidedIngredients);
    if (body.preferredIngredients !== undefined) update.preferredIngredients = sanitizeList(body.preferredIngredients);
    if (body.irritatingIngredients !== undefined) update.irritatingIngredients = sanitizeList(body.irritatingIngredients);
    if (body.ingredientNotes && typeof body.ingredientNotes === 'object' && !Array.isArray(body.ingredientNotes)) {
      const cleanNotes = {};
      for (const [k, v] of Object.entries(body.ingredientNotes).slice(0, 50)) {
        const key = String(k || '').trim().toLowerCase().slice(0, 80);
        if (key && typeof v === 'string') cleanNotes[key] = v.trim().slice(0, 500);
      }
      update.ingredientNotes = cleanNotes;
    }
    const saved = await UserContentPreference.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { userId: req.user.id, ...update } },
      { upsert: true, new: true, runValidators: true }
    );
    const plain = toPlain(saved) || {};
    return res.json({
      success: true,
      preferences: {
        avoidedIngredients: Array.isArray(plain.avoidedIngredients) ? plain.avoidedIngredients : [],
        preferredIngredients: Array.isArray(plain.preferredIngredients) ? plain.preferredIngredients : [],
        irritatingIngredients: Array.isArray(plain.irritatingIngredients) ? plain.irritatingIngredients : [],
        ingredientNotes: plain.ingredientNotes && typeof plain.ingredientNotes === 'object' ? plain.ingredientNotes : {},
      },
    });
  } catch (err) {
    logger.error('PUT /ingredient-preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save ingredient preferences' });
  }
});

// GET /api/product-intelligence/ingredients/:ingredientId
router.get('/ingredients/:ingredientId', async (req, res) => {
  try {
    const targetId = String(req.params.ingredientId || '').trim().toLowerCase();
    const all = await getUnifiedIngredients();
    const rec = all.find((i) => i.id === targetId) || getIngredientRecordById(targetId);
    if (!rec || rec.archived) return res.status(404).json({ message: 'Ingredient not found in knowledge base' });

    const { productDomain = '', productQ = '', productCategory = '' } = req.query || {};
    const catalog = await getUnifiedCatalog();

    // Match products using collision-safe whole-term analyzer (exact ingredient ID match!)
    const allMatchedProducts = [];
    for (const p of catalog) {
      if (p.isCompleteRoutine) continue;
      const keyList = Array.isArray(p.keyIngredients) ? p.keyIngredients : [];
      const fullList = Array.isArray(p.fullIngredientList) ? p.fullIngredientList : [];
      let matchedRaw = null;
      let relationshipType = null;

      for (const tok of keyList) {
        const m = matchIngredientToken(tok);
        if (m?.status === 'recognized' && m.ingredient?.id === rec.id) {
          matchedRaw = tok;
          relationshipType = getIngredientProductRelationship(p, tok);
          break;
        }
      }
      if (!matchedRaw && fullList.length > 0) {
        for (const tok of fullList) {
          const m = matchIngredientToken(tok);
          if (m?.status === 'recognized' && m.ingredient?.id === rec.id) {
            matchedRaw = tok;
            relationshipType = 'verified_complete_inci';
            break;
          }
        }
      }

      if (matchedRaw) {
        allMatchedProducts.push({
          productId: p.productId,
          name: p.productName || p.name,
          category: p.category,
          subcategory: p.subcategory || null,
          texture: p.texture || null,
          domain: p.domain,
          isEverydayEssential: Boolean(p.isEverydayEssential),
          matchedToken: matchedRaw,
          relationshipType,
          productType: p.productType || p.legacyProductType || null,
          skinTypes: p.skinTypes || [],
          hairTypes: p.hairTypes || [],
        });
      }
    }

    const pqLower = String(productQ || '').trim().toLowerCase();
    const pdLower = String(productDomain || '').trim().toLowerCase();
    const pcLower = String(productCategory || '').trim().toLowerCase();

    const filteredProducts = allMatchedProducts.filter((p) => {
      if (pdLower && pdLower !== 'all' && p.domain !== pdLower) return false;
      if (pcLower && String(p.category || '').toLowerCase() !== pcLower) return false;
      if (pqLower) {
        const hay = `${p.name} ${p.category} ${p.subcategory || ''} ${p.productId}`.toLowerCase();
        if (!hay.includes(pqLower)) return false;
      }
      return true;
    });

    const skincareProducts = allMatchedProducts.filter((p) => p.domain === 'skincare');
    const haircareProducts = allMatchedProducts.filter((p) => p.domain === 'haircare');

    const byId = new Map(all.map((i) => [i.id, i]));
    const relatedIngredientRecords = (rec.relatedIngredients || [])
      .map((rid) => byId.get(String(rid).toLowerCase()))
      .filter(Boolean)
      .map((r) => ({
        id: r.id,
        name: r.name,
        category: r.category,
        domain: r.domain,
        simpleExplanation: r.simpleExplanation || r.generalFunction,
        evidenceLabel: getEvidenceMeta(r.evidenceLevel).label,
      }));

    const compatibilityRules = getCompatibilityRulesCatalog().filter(
      (rule) => Array.isArray(rule.pair) && rule.pair.includes(rec.id)
    );

    const enrichedIngredient = {
      ...rec,
      evidenceMeta: getEvidenceMeta(rec.evidenceLevel),
      evidenceLabel: getEvidenceMeta(rec.evidenceLevel).label,
    };

    const relatedContent = await getRelatedContentForIngredient(rec.id, rec.name, 6);

    // Build Ingredient Learning Graph connecting ingredient -> functions -> products -> rules -> guides -> lessons
    const termNeedles = [rec.name, rec.id.replace(/-/g, ' '), ...(rec.aliases || []).slice(0, 3)]
      .filter((t) => typeof t === 'string' && t.trim().length >= 4)
      .map((t) => t.trim().toLowerCase());
    const learningLessons = [];
    for (const course of Array.isArray(LEARNING_COURSES) ? LEARNING_COURSES : []) {
      if (learningLessons.length >= 6) break;
      for (const ch of Array.isArray(course.chapters) ? course.chapters : []) {
        for (const lesson of Array.isArray(ch.lessons) ? ch.lessons : []) {
          if (learningLessons.length >= 6) break;
          const hay = `${lesson.title || ''} ${lesson.summary || ''} ${(lesson.topics || []).join(' ')}`.toLowerCase();
          if (termNeedles.some((n) => hay.includes(n))) {
            learningLessons.push({
              courseCode: course.courseCode,
              courseTitle: course.title,
              lessonSlug: lesson.slug,
              title: lesson.title,
              to: `/learning/courses/${encodeURIComponent(course.courseCode)}`,
            });
          }
        }
      }
    }

    const learningGraph = {
      centerNode: { id: rec.id, name: rec.name, category: rec.category, domain: rec.domain },
      functions: (rec.cosmeticFunctions || []).slice(0, 8),
      linkedProductCount: allMatchedProducts.length,
      linkedRuleCount: compatibilityRules.length,
      linkedGuidesCount: relatedContent.length,
      linkedLessonsCount: learningLessons.length,
      guides: relatedContent,
      learningLessons,
    };

    return res.json({
      success: true,
      ingredient: enrichedIngredient,
      relatedIngredientRecords,
      relatedContent,
      learningGraph,
      compatibilityRules,
      relatedProducts: filteredProducts.slice(0, 36),
      relatedProductStats: {
        totalMatchedCount: allMatchedProducts.length,
        skincareCount: skincareProducts.length,
        haircareCount: haircareProducts.length,
        categories: [...new Set(allMatchedProducts.map((p) => p.category))].sort(),
      },
      skincareProducts: skincareProducts.slice(0, 18),
      haircareProducts: haircareProducts.slice(0, 18),
    });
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
    let prefExclusions = [];
    if (req.user?.id) {
      try {
        const prefDoc = await UserContentPreference.findOne({ userId: req.user.id });
        const plainPref = toPlain(prefDoc);
        if (plainPref) {
          prefExclusions = [
            ...(Array.isArray(plainPref.avoidedIngredients) ? plainPref.avoidedIngredients : []),
            ...(Array.isArray(plainPref.irritatingIngredients) ? plainPref.irritatingIngredients : []),
          ];
        }
      } catch {
        // Ignore preference read errors so compatibility analysis still succeeds.
      }
    }
    const mergedExclusions = getCombinedExclusions(
      sources,
      [...(Array.isArray(exclusions) ? exclusions : []), ...prefExclusions]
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
    let prefExclusions = [];
    if (req.user?.id) {
      try {
        const prefDoc = await UserContentPreference.findOne({ userId: req.user.id });
        const plainPref = toPlain(prefDoc);
        if (plainPref) {
          prefExclusions = [
            ...(Array.isArray(plainPref.avoidedIngredients) ? plainPref.avoidedIngredients : []),
            ...(Array.isArray(plainPref.irritatingIngredients) ? plainPref.irritatingIngredients : []),
          ];
        }
      } catch {
        // Ignore preference read errors so compatibility analysis still succeeds.
      }
    }
    const mergedExclusions = getCombinedExclusions(
      sources,
      [...(Array.isArray(exclusions) ? exclusions : []), ...prefExclusions]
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

router.get('/recently-viewed', auth, async (req, res) => {
  try {
    const docs = await RecentlyViewedProduct.find({ userId: req.user.id }).sort({ viewedAt: -1 });
    const catalog = await getUnifiedCatalog();
    const byId = new Map(catalog.map((p) => [p.productId.toUpperCase(), p]));
    const items = [];
    for (const d of Array.isArray(docs) ? docs.slice(0, 12) : []) {
      const plain = toPlain(d);
      const product = byId.get(String(plain.productId || '').toUpperCase());
      if (product) {
        items.push({
          productId: product.productId,
          viewedAt: plain.viewedAt || plain.createdAt || null,
          product,
        });
      }
    }
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /recently-viewed failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load recently viewed products' });
  }
});

router.post('/recently-viewed', auth, async (req, res) => {
  try {
    const prodId = String(req.body?.productId || '').trim().toUpperCase();
    if (!/^[A-Z0-9-]{3,40}$/.test(prodId)) {
      return res.status(400).json({ message: 'Valid productId is required' });
    }
    const product = await getUnifiedProductById(prodId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found in catalogue' });
    }
    const existing = await RecentlyViewedProduct.findOne({ userId: req.user.id, productId: prodId });
    const now = new Date();
    if (existing) {
      existing.viewedAt = now;
      await existing.save();
    } else {
      await RecentlyViewedProduct.create({
        userId: req.user.id,
        productId: prodId,
        viewedAt: now,
      });
    }
    // Keep capped at 12 most recent entries per user
    const all = await RecentlyViewedProduct.find({ userId: req.user.id }).sort({ viewedAt: -1 });
    if (Array.isArray(all) && all.length > 12) {
      for (const stale of all.slice(12)) {
        const plainStale = toPlain(stale);
        if (plainStale?._id) {
          await RecentlyViewedProduct.deleteOne({ _id: plainStale._id, userId: req.user.id }).catch(() => {});
        }
      }
    }
    return res.status(200).json({ success: true, productId: prodId, viewedAt: now });
  } catch (err) {
    logger.error('POST /recently-viewed failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to record recently viewed product' });
  }
});

// --- Saved Ingredients, Recently Viewed Ingredients & Saved Ingredient Comparisons (strictly req.user.id) ---

router.get('/saved-ingredients', auth, async (req, res) => {
  try {
    const docs = await SavedIngredient.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const all = await getUnifiedIngredients();
    const byId = new Map(all.map((i) => [i.id, i]));
    const items = (Array.isArray(docs) ? docs : []).map((d) => {
      const plain = toPlain(d);
      const ingredient = byId.get(String(plain.ingredientId || '').toLowerCase()) || null;
      return {
        id: String(plain._id || ''),
        ingredientId: plain.ingredientId,
        note: plain.note || '',
        createdAt: plain.createdAt || null,
        unavailable: !ingredient,
        ingredient,
      };
    });
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /saved-ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load saved ingredients' });
  }
});

router.post('/saved-ingredients', auth, async (req, res) => {
  try {
    const targetId = String(req.body?.ingredientId || '').trim().toLowerCase();
    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 300) : '';
    const all = await getUnifiedIngredients();
    const ing = all.find((i) => i.id === targetId);
    if (!ing) return res.status(404).json({ message: 'Ingredient not found in knowledge base' });

    const existing = await SavedIngredient.findOne({ userId: req.user.id, ingredientId: targetId });
    if (existing) {
      existing.note = note;
      await existing.save();
      return res.json({ success: true, alreadySaved: true, item: toPlain(existing), ingredient: ing });
    }
    const created = await SavedIngredient.create({
      userId: req.user.id,
      ingredientId: targetId,
      note,
    });
    return res.status(201).json({ success: true, alreadySaved: false, item: toPlain(created), ingredient: ing });
  } catch (err) {
    logger.error('POST /saved-ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save ingredient' });
  }
});

router.delete('/saved-ingredients/:ingredientId', auth, async (req, res) => {
  try {
    const targetId = String(req.params.ingredientId || '').trim().toLowerCase();
    const result = await SavedIngredient.deleteOne({ userId: req.user.id, ingredientId: targetId });
    if (!result || result.deletedCount === 0) {
      return res.status(404).json({ message: 'Saved ingredient not found' });
    }
    return res.json({ success: true, message: 'Removed saved ingredient.' });
  } catch (err) {
    logger.error('DELETE /saved-ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to remove saved ingredient' });
  }
});

router.get('/recently-viewed-ingredients', auth, async (req, res) => {
  try {
    const docs = await RecentlyViewedIngredient.find({ userId: req.user.id }).sort({ viewedAt: -1 });
    const all = await getUnifiedIngredients();
    const byId = new Map(all.map((i) => [i.id, i]));
    const items = [];
    for (const d of Array.isArray(docs) ? docs.slice(0, 12) : []) {
      const plain = toPlain(d);
      const ingredient = byId.get(String(plain.ingredientId || '').toLowerCase());
      if (ingredient) {
        items.push({
          ingredientId: ingredient.id,
          viewedAt: plain.viewedAt || plain.createdAt || null,
          ingredient,
        });
      }
    }
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /recently-viewed-ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load recently viewed ingredients' });
  }
});

router.post('/recently-viewed-ingredients', auth, async (req, res) => {
  try {
    const ingId = String(req.body?.ingredientId || '').trim().toLowerCase();
    if (!/^[a-z0-9-]{2,80}$/.test(ingId)) {
      return res.status(400).json({ message: 'Valid ingredientId is required' });
    }
    const all = await getUnifiedIngredients();
    if (!all.some((i) => i.id === ingId)) {
      return res.status(404).json({ message: 'Ingredient not found in knowledge base' });
    }
    const existing = await RecentlyViewedIngredient.findOne({ userId: req.user.id, ingredientId: ingId });
    const now = new Date();
    if (existing) {
      existing.viewedAt = now;
      await existing.save();
    } else {
      await RecentlyViewedIngredient.create({ userId: req.user.id, ingredientId: ingId, viewedAt: now });
    }
    const userRows = await RecentlyViewedIngredient.find({ userId: req.user.id }).sort({ viewedAt: -1 });
    if (Array.isArray(userRows) && userRows.length > 12) {
      for (const stale of userRows.slice(12)) {
        const plainStale = toPlain(stale);
        if (plainStale?._id) {
          await RecentlyViewedIngredient.deleteOne({ _id: plainStale._id, userId: req.user.id }).catch(() => {});
        }
      }
    }
    return res.status(200).json({ success: true, ingredientId: ingId, viewedAt: now });
  } catch (err) {
    logger.error('POST /recently-viewed-ingredients failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to record recently viewed ingredient' });
  }
});

router.get('/saved-ingredient-comparisons', auth, async (req, res) => {
  try {
    const docs = await SavedIngredientComparison.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json({
      success: true,
      items: (Array.isArray(docs) ? docs : []).map((d) => {
        const plain = toPlain(d);
        return { ...plain, id: String(plain._id || '') };
      }),
    });
  } catch (err) {
    logger.error('GET /saved-ingredient-comparisons failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load saved ingredient comparisons' });
  }
});

router.post('/saved-ingredient-comparisons', auth, async (req, res) => {
  try {
    const { label = 'Ingredient Comparison', ingredientIds } = req.body || {};
    if (!Array.isArray(ingredientIds) || ingredientIds.length < 2 || ingredientIds.length > 4) {
      return res.status(400).json({ message: 'Provide between 2 and 4 ingredientIds to save.' });
    }
    const uniqueIds = [...new Set(ingredientIds.map((id) => String(id || '').trim().toLowerCase()).filter(Boolean))];
    if (uniqueIds.length < 2) {
      return res.status(400).json({ message: 'Select at least 2 distinct ingredients.' });
    }
    const all = await getUnifiedIngredients();
    const idSet = new Set(all.map((i) => i.id));
    if (uniqueIds.some((id) => !idSet.has(id))) {
      return res.status(404).json({ message: 'One or more ingredients were not found in the knowledge base.' });
    }
    const created = await SavedIngredientComparison.create({
      userId: req.user.id,
      label: typeof label === 'string' && label.trim() ? label.trim().slice(0, 120) : 'Ingredient Comparison',
      ingredientIds: uniqueIds,
    });
    const plain = toPlain(created);
    return res.status(201).json({ success: true, item: { ...plain, id: String(plain._id || '') } });
  } catch (err) {
    logger.error('POST /saved-ingredient-comparisons failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save ingredient comparison' });
  }
});

router.delete('/saved-ingredient-comparisons/:id', auth, async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid comparison id' });
  }
  try {
    const result = await SavedIngredientComparison.deleteOne({ _id: req.params.id, userId: req.user.id });
    if (!result || result.deletedCount === 0) {
      return res.status(404).json({ message: 'Saved ingredient comparison not found' });
    }
    return res.json({ success: true, message: 'Deleted saved ingredient comparison.' });
  } catch (err) {
    logger.error('DELETE /saved-ingredient-comparisons failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete saved ingredient comparison' });
  }
});

module.exports = router;
