const express = require('express');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const HairProfile = require('../models/HairProfile');
const {
  HAIR_TYPES,
  HAIR_SUBCATEGORIES_BY_TYPE,
  HAIR_POROSITIES,
  SCALP_TYPES,
  HAIR_CONCERNS,
  HAIR_LENGTHS,
  HAIR_DENSITIES,
  STRAND_THICKNESSES,
  CHEMICAL_HISTORIES,
  HEAT_STYLING_FREQUENCIES,
  WASH_FREQUENCY_PREFERENCES,
  FRAGRANCE_PREFERENCES,
  HAIR_GOALS,
} = require('../models/HairProfile');
const {
  HAIR_TYPE_GUIDE,
  POROSITY_GUIDE,
  SCALP_TYPE_GUIDE,
  HAIR_CONCERN_RULES,
  SCALP_EDUCATION_TOPICS,
  HAIR_INGREDIENT_GROUPS,
  HAIR_EDUCATION_DISCLAIMER,
} = require('../services/haircare/hairEducationService');
const {
  serializeHairProfile,
  hasHairProfileData,
  validateHairPreferences,
  validateHairProfileInput,
  applyHairProfileUpdate,
} = require('../services/haircare/hairProfileService');
const {
  evaluateHairAssessmentAnswers,
  serializeHairQuestionnaire,
} = require('../services/haircare/hairManualAssessmentService');
const {
  HAIRCARE_CATEGORIES,
  HAIR_SUITABILITY,
  getVerifiedHaircareProducts,
  generateHairRecommendations,
  explainHairCategory,
} = require('../services/haircare/hairRecommendationEngine');

const router = express.Router();

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

// ---------------------------------------------------------------------------
// PUBLIC / GUEST-ACCESSIBLE ENDPOINTS (zero personal DB persistence)
// ---------------------------------------------------------------------------

// GET /api/haircare/education
router.get('/education', (_req, res) => {
  return res.json({
    success: true,
    hairTypes: HAIR_TYPES,
    subcategoriesByType: HAIR_SUBCATEGORIES_BY_TYPE,
    porosities: HAIR_POROSITIES,
    scalpTypes: SCALP_TYPES,
    concerns: HAIR_CONCERNS,
    goals: HAIR_GOALS,
    options: {
      lengths: HAIR_LENGTHS.filter(Boolean),
      densities: HAIR_DENSITIES.filter(Boolean),
      strandThicknesses: STRAND_THICKNESSES.filter(Boolean),
      chemicalHistories: CHEMICAL_HISTORIES,
      heatStylingFrequencies: HEAT_STYLING_FREQUENCIES.filter(Boolean),
      washFrequencyPreferences: WASH_FREQUENCY_PREFERENCES.filter(Boolean),
      fragrancePreferences: FRAGRANCE_PREFERENCES,
    },
    guides: {
      hairTypes: HAIR_TYPE_GUIDE,
      porosities: POROSITY_GUIDE,
      scalpTypes: SCALP_TYPE_GUIDE,
      concerns: HAIR_CONCERN_RULES,
      scalpEducation: SCALP_EDUCATION_TOPICS,
      ingredientGroups: HAIR_INGREDIENT_GROUPS,
    },
    categories: HAIRCARE_CATEGORIES,
    suitabilityCategories: Object.values(HAIR_SUITABILITY),
    disclaimer: HAIR_EDUCATION_DISCLAIMER,
  });
});

// GET /api/haircare/questionnaire
router.get('/questionnaire', (_req, res) => {
  return res.json({
    success: true,
    ...serializeHairQuestionnaire(),
  });
});

// GET /api/haircare/catalog-status
router.get('/catalog-status', (_req, res) => {
  const products = getVerifiedHaircareProducts();
  return res.json({
    success: true,
    productCatalogAvailable: products.length > 0,
    haircareProductCount: products.length,
    supportedCategories: HAIRCARE_CATEGORIES.map((c) => c.key),
    note:
      products.length === 0
        ? 'The current RadiantSkincare catalog contains skincare-only formulations. Haircare recommendations provide category-level educational guidance until verified haircare catalog entries are added.'
        : 'Verified haircare catalog entries are available.',
  });
});

// POST /api/haircare/assessment/preview (Authenticated stateless evaluation without overwriting profile)
router.post('/assessment/preview', auth, (req, res) => {
  const evaluated = evaluateHairAssessmentAnswers(req.body?.answers);
  if (!evaluated.valid) {
    return res.status(400).json({
      message: 'Please review the highlighted questionnaire answers.',
      errors: evaluated.errors,
    });
  }

  const r = evaluated.assessment.result;
  const recommendations = generateHairRecommendations({
    overrides: {
      hairType: r.hairType.value,
      porosity: r.porosity.value,
      scalpType: r.scalpType.value,
      concerns: r.concerns.map((c) => c.value),
      goals: r.goals,
    },
  });

  return res.json({
    success: true,
    saved: false,
    assessment: evaluated.assessment,
    recommendations,
  });
});

// ---------------------------------------------------------------------------
// AUTHENTICATED USER ENDPOINTS (strictly scoped to req.user.id)
// ---------------------------------------------------------------------------

// GET /api/haircare/profile
router.get('/profile', auth, async (req, res) => {
  try {
    const doc = await HairProfile.findOne({ userId: req.user.id });
    if (!doc || !hasHairProfileData(doc)) {
      return res.json({
        success: true,
        hasHairProfile: false,
        profile: doc ? serializeHairProfile(doc) : null,
      });
    }
    return res.json({
      success: true,
      hasHairProfile: true,
      profile: serializeHairProfile(doc),
    });
  } catch (err) {
    logger.error('GET /api/haircare/profile failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load hair profile' });
  }
});

// POST /api/haircare/profile (create new profile; 409 if one already exists)
router.post('/profile', auth, async (req, res) => {
  try {
    const existing = await HairProfile.findOne({ userId: req.user.id });
    if (existing && hasHairProfileData(existing)) {
      return res.status(409).json({
        message: 'A hair profile already exists for this account. Use PUT /api/haircare/profile to update it.',
      });
    }

    const validation = validateHairProfileInput(req.body || {});
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Invalid hair profile data',
        errors: validation.errors,
      });
    }

    const doc = existing || new HairProfile({ userId: req.user.id });
    applyHairProfileUpdate(doc, validation.data, {
      origin: 'self_reported',
      changeSource: 'profile_create',
    });
    await doc.save();

    return res.status(201).json({
      success: true,
      message: 'Hair profile created.',
      profile: serializeHairProfile(doc),
    });
  } catch (err) {
    logger.error('POST /api/haircare/profile failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to create hair profile' });
  }
});

// PUT /api/haircare/profile (create or update profile with history snapshot)
router.put('/profile', auth, async (req, res) => {
  try {
    const existing = await HairProfile.findOne({ userId: req.user.id });
    const validation = validateHairProfileInput(req.body || {}, {
      existingHairType: existing?.hairType?.value || null,
    });
    if (!validation.valid) {
      return res.status(400).json({
        message: 'Invalid hair profile data',
        errors: validation.errors,
      });
    }

    const doc = existing || new HairProfile({ userId: req.user.id });
    applyHairProfileUpdate(doc, validation.data, {
      origin: 'self_reported',
      changeSource: 'profile_update',
    });
    await doc.save();

    return res.json({
      success: true,
      message: 'Hair profile saved.',
      profile: serializeHairProfile(doc),
    });
  } catch (err) {
    logger.error('PUT /api/haircare/profile failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update hair profile' });
  }
});

// PATCH /api/haircare/preferences
router.patch('/preferences', auth, async (req, res) => {
  try {
    const prefCheck = validateHairPreferences(req.body || {});
    if (!prefCheck.valid) {
      return res.status(400).json({
        message: 'Invalid hair preferences',
        errors: prefCheck.errors,
      });
    }
    if (Object.keys(prefCheck.data).length === 0) {
      return res.status(400).json({ message: 'Provide at least one preference field to update' });
    }

    const doc = (await HairProfile.findOne({ userId: req.user.id })) || new HairProfile({ userId: req.user.id });
    applyHairProfileUpdate(doc, { preferences: prefCheck.data }, {
      origin: doc.hairType?.origin || 'unknown',
      changeSource: 'preferences_update',
    });
    await doc.save();

    return res.json({
      success: true,
      message: 'Hair preferences updated.',
      profile: serializeHairProfile(doc),
    });
  } catch (err) {
    logger.error('PATCH /api/haircare/preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update hair preferences' });
  }
});

// POST /api/haircare/assessment (save manual assessment and optionally apply to HairProfile)
router.post('/assessment', auth, async (req, res) => {
  const evaluated = evaluateHairAssessmentAnswers(req.body?.answers);
  if (!evaluated.valid) {
    return res.status(400).json({
      message: 'Please review the highlighted questionnaire answers.',
      errors: evaluated.errors,
    });
  }

  const saveToProfile = Boolean(req.body?.saveToProfile !== false);

  try {
    const doc = (await HairProfile.findOne({ userId: req.user.id })) || new HairProfile({ userId: req.user.id });
    const entry = {
      ...evaluated.assessment,
      appliedToProfile: saveToProfile,
    };

    const existingAssessments = Array.isArray(doc.assessmentHistory) ? [...doc.assessmentHistory] : [];
    existingAssessments.unshift(entry);
    doc.assessmentHistory = existingAssessments.slice(0, 20);

    if (saveToProfile) {
      const r = evaluated.assessment.result;
      applyHairProfileUpdate(
        doc,
        {
          hairType: r.hairType.value,
          porosity: r.porosity.value,
          scalpType: r.scalpType.value,
          concerns: r.concerns.map((c) => c.value),
          ...(r.goals.length > 0 ? { preferences: { goals: r.goals } } : {}),
        },
        {
          origin: 'manual_estimated',
          concernOrigin: 'self_reported',
          assessmentId: entry.assessmentId,
          changeSource: 'manual_assessment',
        }
      );
    }

    await doc.save();

    const recommendations = generateHairRecommendations({
      hairProfile: toPlain(doc),
    });

    return res.status(201).json({
      success: true,
      saved: true,
      appliedToProfile: saveToProfile,
      assessment: entry,
      profile: serializeHairProfile(doc),
      recommendations,
    });
  } catch (err) {
    logger.error('POST /api/haircare/assessment failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save manual hair assessment' });
  }
});

// GET /api/haircare/recommendations
router.get('/recommendations', auth, async (req, res) => {
  try {
    // Strictly keyed on req.user.id — ignores any client-supplied userId.
    const doc = await HairProfile.findOne({ userId: req.user.id });
    const overrides = {};
    if (typeof req.query.hairType === 'string' && HAIR_TYPES.includes(req.query.hairType.trim())) {
      overrides.hairType = req.query.hairType.trim();
    } else if (req.query.hairType !== undefined && req.query.hairType !== '') {
      return res.status(400).json({ message: `Invalid hairType. Allowed: ${HAIR_TYPES.join(', ')}` });
    }
    if (typeof req.query.porosity === 'string' && HAIR_POROSITIES.includes(req.query.porosity.trim())) {
      overrides.porosity = req.query.porosity.trim();
    } else if (req.query.porosity !== undefined && req.query.porosity !== '') {
      return res.status(400).json({ message: `Invalid porosity. Allowed: ${HAIR_POROSITIES.join(', ')}` });
    }
    if (typeof req.query.scalpType === 'string' && SCALP_TYPES.includes(req.query.scalpType.trim())) {
      overrides.scalpType = req.query.scalpType.trim();
    } else if (req.query.scalpType !== undefined && req.query.scalpType !== '') {
      return res.status(400).json({ message: `Invalid scalpType. Allowed: ${SCALP_TYPES.join(', ')}` });
    }

    const result = generateHairRecommendations({
      hairProfile: toPlain(doc),
      overrides,
    });
    return res.json(result);
  } catch (err) {
    logger.error('GET /api/haircare/recommendations failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate haircare recommendations' });
  }
});

// POST /api/haircare/recommendations/generate
router.post('/recommendations/generate', auth, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const doc = await HairProfile.findOne({ userId: req.user.id });

    const validation = Object.keys(body).length > 0
      ? validateHairProfileInput(body, { existingHairType: doc?.hairType?.value || null })
      : { valid: true, data: {} };

    if (!validation.valid) {
      return res.status(400).json({
        message: 'Invalid haircare recommendation parameters',
        errors: validation.errors,
      });
    }

    const d = validation.data;
    const overrides = {};
    if (d.hairType !== undefined) overrides.hairType = d.hairType;
    if (d.subcategory !== undefined) overrides.subcategory = d.subcategory;
    if (d.porosity !== undefined) overrides.porosity = d.porosity;
    if (d.scalpType !== undefined) overrides.scalpType = d.scalpType;
    if (d.concerns !== undefined) overrides.concerns = d.concerns;
    if (d.preferences) {
      if (d.preferences.goals !== undefined) overrides.goals = d.preferences.goals;
      if (d.preferences.chemicalHistory !== undefined) overrides.chemicalHistory = d.preferences.chemicalHistory;
      if (d.preferences.strandThickness !== undefined) overrides.strandThickness = d.preferences.strandThickness;
      if (d.preferences.fragrancePreference !== undefined) overrides.fragrancePreference = d.preferences.fragrancePreference;
      if (d.preferences.knownSensitivities !== undefined) overrides.knownSensitivities = d.preferences.knownSensitivities;
    }

    return res.json(
      generateHairRecommendations({
        hairProfile: toPlain(doc),
        overrides,
      })
    );
  } catch (err) {
    logger.error('POST /api/haircare/recommendations/generate failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate haircare recommendations' });
  }
});

// GET /api/haircare/recommendations/explain/:category
router.get('/recommendations/explain/:category', auth, async (req, res) => {
  try {
    const doc = await HairProfile.findOne({ userId: req.user.id });
    const explanation = explainHairCategory(req.params.category, {
      hairProfile: toPlain(doc),
    });
    if (!explanation) {
      return res.status(404).json({
        message: 'Haircare category not found',
        supportedCategories: HAIRCARE_CATEGORIES.map((c) => c.key),
      });
    }
    return res.json(explanation);
  } catch (err) {
    logger.error('GET /api/haircare/recommendations/explain failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to explain haircare recommendation' });
  }
});

module.exports = router;
