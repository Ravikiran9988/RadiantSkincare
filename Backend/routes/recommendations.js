const express = require('express');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const User = require('../models/User1');
const SkinProfile = require('../models/SkinProfile');
const SkinAssessment = require('../models/SkinAssessment');
const { getProductTypes } = require('../services/recommendations/productCatalogService');
const {
  CANONICAL_SKIN_TYPES,
  SKIN_TYPE_RULES,
  normalizeSkinTypeKey,
  getSkinTypeRule,
} = require('../services/recommendations/skinTypeRules');
const {
  CANONICAL_CONCERNS,
  CONCERN_RULES,
  normalizeConcernKey,
  getConcernRule,
} = require('../services/recommendations/concernRules');
const {
  INGREDIENT_KNOWLEDGE,
  INGREDIENT_SOURCE_NOTE,
} = require('../services/recommendations/ingredientKnowledge');
const {
  SUITABILITY_CATEGORIES,
  VALID_CLIMATES,
  VALID_BUDGETS,
  VALID_FRAGRANCE_PREFS,
  CLIMATE_GUIDANCE,
  generateRecommendations,
  explainSingleProduct,
} = require('../services/recommendations/recommendationEngine');

const router = express.Router();
const VALID_SENSITIVITY_INPUTS = ['Yes', 'No', 'Unsure', 'Unknown'];

function toPlainObject(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

async function loadUserRecommendationSources(userId) {
  const [userDoc, profileDoc, assessmentDoc] = await Promise.all([
    User.findById(userId).select('preferences'),
    SkinProfile.findOne({ userId }),
    SkinAssessment.findOne({ userId }).sort({ createdAt: -1 }),
  ]);

  const user = toPlainObject(userDoc);
  const skinProfile = toPlainObject(profileDoc);
  const latestAssessment = toPlainObject(assessmentDoc);

  return {
    userPreferences: user?.preferences || null,
    skinProfile,
    latestAssessment,
  };
}

function parseLimit(rawLimit, defaultVal = 6) {
  if (rawLimit === undefined || rawLimit === null || rawLimit === '') {
    return { valid: true, value: defaultVal };
  }
  const parsed = Number(rawLimit);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 24) {
    return { valid: false, error: 'limit must be an integer between 1 and 24' };
  }
  return { valid: true, value: parsed };
}

function parseBooleanFlag(rawValue) {
  if (rawValue === undefined || rawValue === null || rawValue === '') {
    return { valid: true, value: false };
  }
  if (typeof rawValue === 'boolean') return { valid: true, value: rawValue };
  if (rawValue === 'true' || rawValue === '1') return { valid: true, value: true };
  if (rawValue === 'false' || rawValue === '0') return { valid: true, value: false };
  return { valid: false, error: 'includeUncertainAi must be a boolean' };
}

async function validateRecommendationOverrides(rawInput = {}, { allowEmpty = true } = {}) {
  const input = rawInput && typeof rawInput === 'object' && !Array.isArray(rawInput) ? rawInput : {};
  const errors = {};
  const overrides = {};

  if (input.skinType !== undefined && input.skinType !== null && input.skinType !== '') {
    if (typeof input.skinType !== 'string') {
      errors.skinType = 'skinType must be a string';
    } else {
      const normalized = normalizeSkinTypeKey(input.skinType);
      if (!normalized) {
        errors.skinType = `skinType must be one of: ${CANONICAL_SKIN_TYPES.join(', ')}`;
      } else {
        overrides.skinType = normalized;
      }
    }
  }

  if (input.concerns !== undefined && input.concerns !== null) {
    if (Array.isArray(input.concerns)) {
      if (input.concerns.length > 20) {
        errors.concerns = 'Too many concerns provided (max 20)';
      } else {
        const cleaned = [];
        for (const item of input.concerns) {
          if (typeof item !== 'string') {
            errors.concerns = 'Each concern must be a string';
            break;
          }
          const normalized = normalizeConcernKey(item);
          if (!normalized) {
            errors.concerns = `Unrecognized concern "${item.slice(0, 60)}"`;
            break;
          }
          if (!cleaned.includes(normalized)) cleaned.push(normalized);
        }
        if (!errors.concerns) overrides.concerns = cleaned;
      }
    } else if (typeof input.concerns === 'string' && input.concerns.trim()) {
      const parts = input.concerns
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const cleaned = [];
      for (const item of parts) {
        const normalized = normalizeConcernKey(item);
        if (!normalized) {
          errors.concerns = `Unrecognized concern "${item.slice(0, 60)}"`;
          break;
        }
        if (!cleaned.includes(normalized)) cleaned.push(normalized);
      }
      if (!errors.concerns) overrides.concerns = cleaned;
    } else if (typeof input.concerns !== 'string') {
      errors.concerns = 'concerns must be an array of concern names or a comma-separated string';
    }
  }

  if (input.productType !== undefined && input.productType !== null && input.productType !== '') {
    if (typeof input.productType !== 'string') {
      errors.productType = 'productType must be a string';
    } else {
      const trimmed = input.productType.trim();
      const validTypes = await getProductTypes();
      if (
        trimmed !== 'Any Product' &&
        trimmed !== 'All Products' &&
        !validTypes.some((t) => t.toLowerCase() === trimmed.toLowerCase())
      ) {
        errors.productType = `productType must be Any Product or one of: ${validTypes.join(', ')}`;
      } else {
        overrides.productType = trimmed;
      }
    }
  }

  if (input.sensitivity !== undefined && input.sensitivity !== null && input.sensitivity !== '') {
    if (typeof input.sensitivity !== 'string' || !VALID_SENSITIVITY_INPUTS.includes(input.sensitivity.trim())) {
      errors.sensitivity = `sensitivity must be one of: ${VALID_SENSITIVITY_INPUTS.join(', ')}`;
    } else {
      overrides.sensitivity = input.sensitivity.trim();
    }
  }

  if (
    input.fragrancePreference !== undefined &&
    input.fragrancePreference !== null &&
    input.fragrancePreference !== ''
  ) {
    if (
      typeof input.fragrancePreference !== 'string' ||
      !VALID_FRAGRANCE_PREFS.includes(input.fragrancePreference.trim())
    ) {
      errors.fragrancePreference = `fragrancePreference must be one of: ${VALID_FRAGRANCE_PREFS.join(', ')}`;
    } else {
      overrides.fragrancePreference = input.fragrancePreference.trim();
    }
  }

  if (input.budgetRange !== undefined && input.budgetRange !== null && input.budgetRange !== '') {
    if (typeof input.budgetRange !== 'string' || !VALID_BUDGETS.includes(input.budgetRange.trim())) {
      errors.budgetRange = `budgetRange must be one of: ${VALID_BUDGETS.join(', ')}`;
    } else {
      overrides.budgetRange = input.budgetRange.trim();
    }
  }

  if (input.climate !== undefined && input.climate !== null && input.climate !== '') {
    if (typeof input.climate !== 'string' || !VALID_CLIMATES.includes(input.climate.trim().toLowerCase())) {
      errors.climate = `climate must be one of: ${VALID_CLIMATES.join(', ')}`;
    } else {
      overrides.climate = input.climate.trim().toLowerCase();
    }
  }

  if (input.exclusions !== undefined && input.exclusions !== null) {
    if (Array.isArray(input.exclusions)) {
      if (input.exclusions.length > 30) {
        errors.exclusions = 'Too many exclusions provided (max 30)';
      } else if (input.exclusions.some((item) => typeof item !== 'string' || item.trim().length > 80)) {
        errors.exclusions = 'Each exclusion must be a string up to 80 characters';
      } else {
        overrides.exclusions = input.exclusions;
      }
    } else if (typeof input.exclusions === 'string') {
      overrides.exclusions = input.exclusions;
    } else {
      errors.exclusions = 'exclusions must be an array of ingredient strings or a comma-separated string';
    }
  }

  const limitCheck = parseLimit(input.limit);
  if (!limitCheck.valid) {
    errors.limit = limitCheck.error;
  }

  const includeAiCheck = parseBooleanFlag(input.includeUncertainAi);
  if (!includeAiCheck.valid) {
    errors.includeUncertainAi = includeAiCheck.error;
  } else {
    overrides.includeUncertainAi = includeAiCheck.value;
  }

  if (!allowEmpty && Object.keys(overrides).length === 0) {
    errors._general = 'Provide at least one filter or profile override';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    overrides,
    limit: limitCheck.value,
  };
}

// GET /api/recommendations/metadata (authenticated reference vocabulary)
router.get('/metadata', auth, async (_req, res) => {
  try {
    const productTypes = await getProductTypes();
    return res.json({
      success: true,
      skinTypes: CANONICAL_SKIN_TYPES.map((key) => ({
        key,
        label: SKIN_TYPE_RULES[key].label,
      })),
      concerns: CANONICAL_CONCERNS.map((key) => ({
        key,
        displayName: CONCERN_RULES[key].displayName,
      })),
      productTypes,
      climates: Object.values(CLIMATE_GUIDANCE).map(({ key, label }) => ({ key, label })),
      suitabilityCategories: Object.values(SUITABILITY_CATEGORIES),
      verifiedIngredientCount: INGREDIENT_KNOWLEDGE.length,
      ingredientSourceNote: INGREDIENT_SOURCE_NOTE,
    });
  } catch (err) {
    logger.error('Recommendation metadata error', { message: err.message });
    return res.status(500).json({ message: 'Failed to load recommendation metadata' });
  }
});

// GET /api/recommendations (personalized recommendations for authenticated user)
router.get('/', auth, async (req, res) => {
  try {
    const validation = await validateRecommendationOverrides(req.query || {}, { allowEmpty: true });
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Invalid recommendation query parameters',
        errors: validation.errors,
      });
    }

    // Always key profile lookup strictly on req.user.id — never trust client userId.
    const sources = await loadUserRecommendationSources(req.user.id);
    const result = await generateRecommendations({
      ...sources,
      overrides: validation.overrides,
      limit: validation.limit,
    });

    return res.json(result);
  } catch (err) {
    logger.error('GET /api/recommendations failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate skincare recommendations' });
  }
});

// POST /api/recommendations/generate (explicit validated overrides merged with server profile)
router.post('/generate', auth, async (req, res) => {
  try {
    const validation = await validateRecommendationOverrides(req.body || {}, { allowEmpty: true });
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Invalid recommendation request parameters',
        errors: validation.errors,
      });
    }

    const sources = await loadUserRecommendationSources(req.user.id);
    const result = await generateRecommendations({
      ...sources,
      overrides: validation.overrides,
      limit: validation.limit,
    });

    return res.json(result);
  } catch (err) {
    logger.error('POST /api/recommendations/generate failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate skincare recommendations' });
  }
});

// GET /api/recommendations/concern/:concern
router.get('/concern/:concern', auth, async (req, res) => {
  const concernKey = normalizeConcernKey(req.params.concern);
  if (!concernKey) {
    return res.status(400).json({
      message: 'Unrecognized cosmetic concern',
      supportedConcerns: CANONICAL_CONCERNS,
    });
  }

  try {
    const validation = await validateRecommendationOverrides(
      { ...(req.query || {}), concerns: [concernKey] },
      { allowEmpty: true }
    );
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Invalid query parameters',
        errors: validation.errors,
      });
    }

    const sources = await loadUserRecommendationSources(req.user.id);
    const result = await generateRecommendations({
      ...sources,
      overrides: validation.overrides,
      limit: validation.limit,
    });

    return res.json({
      ...result,
      concernIntelligence: getConcernRule(concernKey),
    });
  } catch (err) {
    logger.error('GET /api/recommendations/concern failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load concern recommendations' });
  }
});

// GET /api/recommendations/skin-type/:skinType
router.get('/skin-type/:skinType', auth, async (req, res) => {
  const skinTypeKey = normalizeSkinTypeKey(req.params.skinType);
  if (!skinTypeKey) {
    return res.status(400).json({
      message: 'Unrecognized skin type',
      supportedSkinTypes: CANONICAL_SKIN_TYPES,
    });
  }

  try {
    const validation = await validateRecommendationOverrides(
      { ...(req.query || {}), skinType: skinTypeKey },
      { allowEmpty: true }
    );
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Invalid query parameters',
        errors: validation.errors,
      });
    }

    const sources = await loadUserRecommendationSources(req.user.id);
    const result = await generateRecommendations({
      ...sources,
      overrides: validation.overrides,
      limit: validation.limit,
    });

    return res.json({
      ...result,
      skinTypeRule: getSkinTypeRule(skinTypeKey),
    });
  } catch (err) {
    logger.error('GET /api/recommendations/skin-type failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load skin-type recommendations' });
  }
});

// GET /api/recommendations/explain/:productId
router.get('/explain/:productId', auth, async (req, res) => {
  const productId = String(req.params.productId || '').trim();
  if (!/^[A-Za-z0-9-]{3,24}$/.test(productId)) {
    return res.status(400).json({ message: 'Invalid productId format' });
  }

  try {
    const validation = await validateRecommendationOverrides(req.query || {}, { allowEmpty: true });
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Invalid query parameters',
        errors: validation.errors,
      });
    }

    const sources = await loadUserRecommendationSources(req.user.id);
    const explanation = await explainSingleProduct(productId, {
      ...sources,
      overrides: validation.overrides,
    });

    if (!explanation) {
      return res.status(404).json({ message: 'Product formulation not found in catalog' });
    }

    return res.json(explanation);
  } catch (err) {
    logger.error('GET /api/recommendations/explain failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to explain product recommendation' });
  }
});

module.exports = router;
