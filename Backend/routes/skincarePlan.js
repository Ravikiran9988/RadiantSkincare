const express = require('express');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const User = require('../models/User1');
const SkinProfile = require('../models/SkinProfile');
const SkinAssessment = require('../models/SkinAssessment');
const SkincarePlan = require('../models/SkincarePlan');
const {
  PLAN_COMPLEXITIES,
  TASK06_CONTRACT_VERSION,
} = require('../models/SkincarePlan');
const {
  ALLOWED_STEP_CATEGORIES,
  makeStepId,
  generateSkincarePlan,
  computePlanOutdated,
  sanitizeAndVerifyPlanSteps,
  annotatePlanCatalogAvailability,
  buildTask06RoutineDraft,
} = require('../services/skincarePlan/skincarePlanService');
const { BEGINNER_EDUCATION_MODULES } = require('../services/skincarePlan/usageEducationService');
const {
  VALID_BUDGETS,
  VALID_FRAGRANCE_PREFS,
  normalizeExclusions,
} = require('../services/recommendations/recommendationEngine');
const { buildSeasonalGuidance } = require('../services/skincarePlan/seasonalGuidanceService');

const router = express.Router();
const ALLOWED_CLIMATES = ['', 'hot', 'humid', 'dry', 'sunny', 'cold', 'mild'];

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

async function loadUserContext(userId) {
  const [userDoc, profileDoc, assessmentDoc, planDoc] = await Promise.all([
    User.findById(userId).select('preferences'),
    SkinProfile.findOne({ userId }),
    SkinAssessment.findOne({ userId }).sort({ createdAt: -1 }),
    SkincarePlan.findOne({ userId }),
  ]);

  return {
    userPreferences: toPlain(userDoc)?.preferences || null,
    skinProfile: toPlain(profileDoc),
    latestAssessment: toPlain(assessmentDoc),
    savedPlanDoc: planDoc,
  };
}

function buildProfileOverview(skinProfile, latestAssessment, userPreferences) {
  return {
    hasSkinProfile: Boolean(
      skinProfile &&
        ((skinProfile.skinType?.origin && skinProfile.skinType.origin !== 'unknown') ||
          (Array.isArray(skinProfile.concerns) && skinProfile.concerns.length > 0))
    ),
    skinType: {
      value: skinProfile?.skinType?.value || 'Uncertain',
      origin: skinProfile?.skinType?.origin || 'unknown',
    },
    concerns: Array.isArray(skinProfile?.concerns)
      ? skinProfile.concerns.map((c) => ({ value: c.value, origin: c.origin || 'unknown' }))
      : [],
    sensitivity: {
      value: skinProfile?.sensitivity?.value || 'Unknown',
      origin: skinProfile?.sensitivity?.origin || 'unknown',
    },
    climate: skinProfile?.climate?.value || userPreferences?.climatePreference || '',
    budgetRange: userPreferences?.budgetRange || 'any',
    fragrancePreference: userPreferences?.fragrancePreference || 'no_preference',
    latestAssessment: latestAssessment
      ? {
          id: String(latestAssessment._id || latestAssessment.id || ''),
          method: latestAssessment.method,
          status: latestAssessment.status,
          certainty: latestAssessment.certainty,
          skinType: latestAssessment.result?.skinType?.value || null,
          skinTypeUncertain: Boolean(latestAssessment.result?.skinType?.uncertain),
          createdAt: latestAssessment.createdAt || null,
        }
      : null,
  };
}

function validatePlanPreferences(raw = {}, fallback = {}) {
  const input = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const errors = {};
  const prefs = {
    planComplexity: fallback.planComplexity || 'balanced',
    includeOptionalActives:
      fallback.includeOptionalActives !== undefined ? Boolean(fallback.includeOptionalActives) : true,
    fragrancePreference: fallback.fragrancePreference || 'no_preference',
    budgetRange: fallback.budgetRange || 'any',
    climatePreference: fallback.climatePreference || '',
    exclusions: Array.isArray(fallback.exclusions) ? fallback.exclusions : [],
  };

  if (input.planComplexity !== undefined) {
    if (!PLAN_COMPLEXITIES.includes(input.planComplexity)) {
      errors.planComplexity = `planComplexity must be one of: ${PLAN_COMPLEXITIES.join(', ')}`;
    } else {
      prefs.planComplexity = input.planComplexity;
    }
  }

  if (input.includeOptionalActives !== undefined) {
    if (typeof input.includeOptionalActives !== 'boolean') {
      errors.includeOptionalActives = 'includeOptionalActives must be a boolean';
    } else {
      prefs.includeOptionalActives = input.includeOptionalActives;
    }
  }

  if (input.fragrancePreference !== undefined) {
    if (!VALID_FRAGRANCE_PREFS.includes(input.fragrancePreference)) {
      errors.fragrancePreference = `fragrancePreference must be one of: ${VALID_FRAGRANCE_PREFS.join(', ')}`;
    } else {
      prefs.fragrancePreference = input.fragrancePreference;
    }
  }

  if (input.budgetRange !== undefined) {
    if (!VALID_BUDGETS.includes(input.budgetRange)) {
      errors.budgetRange = `budgetRange must be one of: ${VALID_BUDGETS.join(', ')}`;
    } else {
      prefs.budgetRange = input.budgetRange;
    }
  }

  if (input.climatePreference !== undefined) {
    const val = typeof input.climatePreference === 'string' ? input.climatePreference.trim().toLowerCase() : null;
    if (val === null || !ALLOWED_CLIMATES.includes(val)) {
      errors.climatePreference = `climatePreference must be empty or one of: ${ALLOWED_CLIMATES.filter(Boolean).join(', ')}`;
    } else {
      prefs.climatePreference = val;
    }
  }

  if (input.exclusions !== undefined) {
    if (!Array.isArray(input.exclusions) && typeof input.exclusions !== 'string') {
      errors.exclusions = 'exclusions must be an array or comma-separated string';
    } else {
      prefs.exclusions = normalizeExclusions(input.exclusions).exclusions;
    }
  }

  return { valid: Object.keys(errors).length === 0, errors, preferences: prefs };
}

function sanitizeWeatherInput(rawWeather) {
  if (!rawWeather || typeof rawWeather !== 'object' || Array.isArray(rawWeather)) {
    return null;
  }
  if (rawWeather.isLiveWeather !== true) return null;
  return {
    isLiveWeather: true,
    source: typeof rawWeather.source === 'string' ? rawWeather.source.slice(0, 40) : 'openweathermap',
    location: typeof rawWeather.location === 'string' ? rawWeather.location.slice(0, 80) : null,
    temperatureC:
      rawWeather.temperatureC !== null && Number.isFinite(Number(rawWeather.temperatureC))
        ? Number(rawWeather.temperatureC)
        : null,
    humidity:
      rawWeather.humidity !== null && Number.isFinite(Number(rawWeather.humidity))
        ? Number(rawWeather.humidity)
        : null,
    uvIndex:
      rawWeather.uvIndex !== null && Number.isFinite(Number(rawWeather.uvIndex))
        ? Number(rawWeather.uvIndex)
        : null,
    condition: typeof rawWeather.condition === 'string' ? rawWeather.condition.slice(0, 40) : null,
    climateCategory:
      typeof rawWeather.climateCategory === 'string' ? rawWeather.climateCategory.slice(0, 20) : null,
    updatedAt: typeof rawWeather.updatedAt === 'string' ? rawWeather.updatedAt.slice(0, 40) : null,
  };
}

// GET /api/skincare-plan/education
router.get('/education', auth, (_req, res) => {
  return res.json({
    success: true,
    allowedCategories: ALLOWED_STEP_CATEGORIES,
    modules: BEGINNER_EDUCATION_MODULES,
    task06ContractVersion: TASK06_CONTRACT_VERSION,
  });
});

// GET /api/skincare-plan
router.get('/', auth, async (req, res) => {
  try {
    const { userPreferences, skinProfile, latestAssessment, savedPlanDoc } =
      await loadUserContext(req.user.id);
    const profileOverview = buildProfileOverview(skinProfile, latestAssessment, userPreferences);

    if (savedPlanDoc) {
      const annotated = await annotatePlanCatalogAvailability(savedPlanDoc);
      const outdated = computePlanOutdated(annotated, skinProfile, latestAssessment);
      return res.json({
        success: true,
        hasSavedPlan: true,
        plan: annotated,
        isOutdated: outdated.isOutdated,
        outdatedReasons: outdated.reasons,
        profileOverview,
        allowedCategories: ALLOWED_STEP_CATEGORIES,
        beginnerEducation: BEGINNER_EDUCATION_MODULES,
      });
    }

    // No saved plan yet -> return honest unsaved starter preview built via Task 03A.
    const preview = await generateSkincarePlan({
      userPreferences,
      skinProfile,
      latestAssessment,
      planPreferences: {},
    });

    return res.json({
      success: true,
      hasSavedPlan: false,
      plan: preview,
      isOutdated: false,
      outdatedReasons: [],
      profileOverview,
      allowedCategories: ALLOWED_STEP_CATEGORIES,
      beginnerEducation: BEGINNER_EDUCATION_MODULES,
    });
  } catch (err) {
    logger.error('GET /api/skincare-plan failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load personalized skincare plan' });
  }
});

// POST /api/skincare-plan/generate
router.post('/generate', auth, async (req, res) => {
  try {
    const { userPreferences, skinProfile, latestAssessment, savedPlanDoc } =
      await loadUserContext(req.user.id);
    const savedPlain = toPlain(savedPlanDoc);

    const prefCheck = validatePlanPreferences(req.body?.preferences || req.body || {}, {
      ...(savedPlain?.preferences || {}),
      fragrancePreference:
        req.body?.preferences?.fragrancePreference ||
        req.body?.fragrancePreference ||
        userPreferences?.fragrancePreference ||
        'no_preference',
      budgetRange:
        req.body?.preferences?.budgetRange ||
        req.body?.budgetRange ||
        userPreferences?.budgetRange ||
        'any',
      climatePreference:
        req.body?.preferences?.climatePreference ??
        req.body?.climatePreference ??
        skinProfile?.climate?.value ??
        userPreferences?.climatePreference ??
        '',
    });

    if (!prefCheck.valid) {
      return res.status(400).json({
        message: 'Invalid plan preferences',
        errors: prefCheck.errors,
      });
    }

    const weatherData = sanitizeWeatherInput(req.body?.weatherData);
    const generated = await generateSkincarePlan({
      userPreferences,
      skinProfile,
      latestAssessment,
      planPreferences: prefCheck.preferences,
      weatherData,
      previousPlan: savedPlain,
    });

    if (req.body?.save === true) {
      const savePayload = {
        userId: req.user.id,
        version: generated.version,
        status: 'saved',
        generatedAt: new Date(generated.generatedAt),
        task06ContractVersion: TASK06_CONTRACT_VERSION,
        preferences: generated.preferences,
        profileSnapshot: generated.profileSnapshot,
        suggestedFocus: generated.suggestedFocus,
        recommendedCategories: generated.recommendedCategories,
        amSteps: generated.amSteps,
        pmSteps: generated.pmSteps,
        seasonalGuidance: generated.seasonalGuidance,
        warnings: generated.warnings,
        conflicts: generated.conflicts,
        dataNotices: generated.dataNotices,
        educationalNotes: generated.educationalNotes,
        history: generated.history,
      };
      const saved = await SkincarePlan.findOneAndUpdate(
        { userId: req.user.id },
        { $set: savePayload },
        { upsert: true, new: true, runValidators: true }
      );
      return res.json({
        success: true,
        saved: true,
        plan: await annotatePlanCatalogAvailability(saved),
        beginnerEducation: BEGINNER_EDUCATION_MODULES,
      });
    }

    return res.json({
      success: true,
      saved: false,
      plan: generated,
      beginnerEducation: BEGINNER_EDUCATION_MODULES,
    });
  } catch (err) {
    logger.error('POST /api/skincare-plan/generate failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate skincare plan' });
  }
});

// PUT /api/skincare-plan (save/approve customized plan; re-verifies every product & exclusion)
router.put('/', auth, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { userPreferences, skinProfile, latestAssessment, savedPlanDoc } =
      await loadUserContext(req.user.id);
    const savedPlain = toPlain(savedPlanDoc);

    const prefCheck = validatePlanPreferences(body.preferences || {}, savedPlain?.preferences || {
      fragrancePreference: userPreferences?.fragrancePreference || 'no_preference',
      budgetRange: userPreferences?.budgetRange || 'any',
      climatePreference: skinProfile?.climate?.value || userPreferences?.climatePreference || '',
    });
    if (!prefCheck.valid) {
      return res.status(400).json({
        message: 'Invalid plan preferences',
        errors: prefCheck.errors,
      });
    }

    const contextOptions = {
      userPreferences,
      skinProfile,
      latestAssessment,
      overrides: {
        fragrancePreference: prefCheck.preferences.fragrancePreference,
        budgetRange: prefCheck.preferences.budgetRange,
        exclusions: prefCheck.preferences.exclusions,
        climate: prefCheck.preferences.climatePreference || undefined,
      },
    };

    const [amCheck, pmCheck] = await Promise.all([
      sanitizeAndVerifyPlanSteps(body.amSteps, 'AM', contextOptions),
      sanitizeAndVerifyPlanSteps(body.pmSteps, 'PM', contextOptions),
    ]);

    if (!amCheck.valid) return res.status(400).json({ message: amCheck.error });
    if (!pmCheck.valid) return res.status(400).json({ message: pmCheck.error });

    const weatherData = sanitizeWeatherInput(body.weatherData);
    const seasonalGuidance = buildSeasonalGuidance({
      weather: weatherData,
      manualClimate: prefCheck.preferences.climatePreference || null,
    });

    const now = new Date();
    const history = Array.isArray(savedPlain?.history) ? [...savedPlain.history] : [];
    const nextVersion = savedPlain ? Number(savedPlain.version || 1) + 1 : 1;
    if (savedPlain) {
      history.unshift({
        version: savedPlain.version || 1,
        generatedAt: savedPlain.generatedAt || savedPlain.createdAt || now,
        savedAt: now,
        reason: 'saved_update',
        effectiveSkinType: savedPlain.profileSnapshot?.effectiveSkinType || 'Uncertain',
        effectiveConcerns: savedPlain.profileSnapshot?.effectiveConcerns || [],
        amStepCount: Array.isArray(savedPlain.amSteps) ? savedPlain.amSteps.length : 0,
        pmStepCount: Array.isArray(savedPlain.pmSteps) ? savedPlain.pmSteps.length : 0,
      });
    }

    const warnings = [...new Set([...(Array.isArray(body.warnings) ? body.warnings.filter((w) => typeof w === 'string').slice(0, 10) : []), ...amCheck.warnings, ...pmCheck.warnings])];
    const updateDoc = {
      userId: req.user.id,
      version: nextVersion,
      status: 'saved',
      generatedAt: body.generatedAt ? new Date(body.generatedAt) : now,
      task06ContractVersion: TASK06_CONTRACT_VERSION,
      preferences: prefCheck.preferences,
      profileSnapshot:
        body.profileSnapshot && typeof body.profileSnapshot === 'object'
          ? {
              ...body.profileSnapshot,
              latestAssessmentId: latestAssessment?._id ? String(latestAssessment._id) : null,
            }
          : savedPlain?.profileSnapshot || {},
      suggestedFocus: Array.isArray(body.suggestedFocus)
        ? body.suggestedFocus.filter((s) => typeof s === 'string').slice(0, 6)
        : savedPlain?.suggestedFocus || [],
      recommendedCategories: [...new Set([...amCheck.steps, ...pmCheck.steps].map((s) => s.category))],
      amSteps: amCheck.steps,
      pmSteps: pmCheck.steps,
      seasonalGuidance,
      warnings,
      conflicts: Array.isArray(body.conflicts)
        ? body.conflicts.filter((c) => typeof c === 'string').slice(0, 10)
        : [],
      dataNotices: Array.isArray(body.dataNotices)
        ? body.dataNotices.filter((n) => typeof n === 'string').slice(0, 10)
        : [],
      educationalNotes: Array.isArray(body.educationalNotes)
        ? body.educationalNotes.filter((n) => typeof n === 'string').slice(0, 10)
        : [],
      history: history.slice(0, 10),
    };

    const saved = await SkincarePlan.findOneAndUpdate(
      { userId: req.user.id },
      { $set: updateDoc },
      { upsert: true, new: true, runValidators: true }
    );

    return res.json({
      success: true,
      message: 'Skincare plan saved successfully.',
      plan: await annotatePlanCatalogAvailability(saved),
    });
  } catch (err) {
    logger.error('PUT /api/skincare-plan failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save skincare plan' });
  }
});

// PATCH /api/skincare-plan/preferences
router.patch('/preferences', auth, async (req, res) => {
  try {
    const savedPlanDoc = await SkincarePlan.findOne({ userId: req.user.id });
    if (!savedPlanDoc) {
      return res.status(404).json({ message: 'No saved skincare plan found. Generate and save a plan first.' });
    }
    const savedPlain = toPlain(savedPlanDoc);
    const prefCheck = validatePlanPreferences(req.body || {}, savedPlain.preferences || {});
    if (!prefCheck.valid) {
      return res.status(400).json({
        message: 'Invalid plan preferences',
        errors: prefCheck.errors,
      });
    }

    savedPlanDoc.preferences = prefCheck.preferences;
    if (prefCheck.preferences.climatePreference) {
      savedPlanDoc.seasonalGuidance = buildSeasonalGuidance({
        manualClimate: prefCheck.preferences.climatePreference,
      });
    }
    await savedPlanDoc.save();

    return res.json({
      success: true,
      message: 'Plan preferences updated. Regenerate the plan to apply them to suggested steps.',
      plan: await annotatePlanCatalogAvailability(savedPlanDoc),
    });
  } catch (err) {
    logger.error('PATCH /api/skincare-plan/preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update plan preferences' });
  }
});

// POST /api/skincare-plan/steps
router.post('/steps', auth, async (req, res) => {
  try {
    const { timeOfDay, category, stepName, suggestedProductId = null, purpose = '' } = req.body || {};
    if (!['AM', 'PM'].includes(timeOfDay)) {
      return res.status(400).json({ message: 'timeOfDay must be AM or PM' });
    }
    if (!ALLOWED_STEP_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `category must be one of: ${ALLOWED_STEP_CATEGORIES.join(', ')}`,
      });
    }
    if (typeof stepName !== 'string' || !stepName.trim()) {
      return res.status(400).json({ message: 'stepName is required' });
    }

    const { userPreferences, skinProfile, latestAssessment, savedPlanDoc } =
      await loadUserContext(req.user.id);
    if (!savedPlanDoc) {
      return res.status(404).json({ message: 'No saved skincare plan found. Save a plan before adding steps.' });
    }

    const field = timeOfDay === 'AM' ? 'amSteps' : 'pmSteps';
    const currentSteps = Array.isArray(savedPlanDoc[field])
      ? savedPlanDoc[field].map((s) => (typeof s.toObject === 'function' ? s.toObject() : s))
      : [];

    const candidate = {
      stepId: makeStepId(timeOfDay, category, 'custom'),
      order: currentSteps.length + 1,
      timeOfDay,
      category,
      stepName: stepName.trim().slice(0, 120),
      isCore: false,
      isOptional: true,
      isCustom: true,
      purpose: typeof purpose === 'string' ? purpose.trim().slice(0, 400) : '',
      whyRelevant: 'Added manually to your suggested skincare plan.',
      suggestedProductId: suggestedProductId ? String(suggestedProductId).trim() : null,
    };

    const prefs = toPlain(savedPlanDoc)?.preferences || {};
    const verification = await sanitizeAndVerifyPlanSteps([...currentSteps, candidate], timeOfDay, {
      userPreferences,
      skinProfile,
      latestAssessment,
      overrides: {
        fragrancePreference: prefs.fragrancePreference,
        budgetRange: prefs.budgetRange,
        exclusions: prefs.exclusions,
      },
    });
    if (!verification.valid) {
      return res.status(400).json({ message: verification.error });
    }

    savedPlanDoc[field] = verification.steps;
    savedPlanDoc.warnings = [...new Set([...(savedPlanDoc.warnings || []), ...verification.warnings])].slice(0, 12);
    await savedPlanDoc.save();

    return res.status(201).json({
      success: true,
      warnings: verification.warnings,
      plan: await annotatePlanCatalogAvailability(savedPlanDoc),
    });
  } catch (err) {
    logger.error('POST /api/skincare-plan/steps failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to add step to skincare plan' });
  }
});

// DELETE /api/skincare-plan/steps/:stepId (removes optional steps only)
router.delete('/steps/:stepId', auth, async (req, res) => {
  try {
    const stepId = String(req.params.stepId || '').trim();
    if (!stepId) {
      return res.status(400).json({ message: 'stepId is required' });
    }

    const savedPlanDoc = await SkincarePlan.findOne({ userId: req.user.id });
    if (!savedPlanDoc) {
      return res.status(404).json({ message: 'No saved skincare plan found.' });
    }

    for (const field of ['amSteps', 'pmSteps']) {
      const steps = Array.isArray(savedPlanDoc[field])
        ? savedPlanDoc[field].map((s) => (typeof s.toObject === 'function' ? s.toObject() : s))
        : [];
      const index = steps.findIndex((s) => s.stepId === stepId);
      if (index >= 0) {
        if (steps[index].isCore) {
          return res.status(400).json({
            message: 'Core steps (cleanser, moisturizer, and AM sunscreen) cannot be deleted from the baseline plan.',
          });
        }
        steps.splice(index, 1);
        savedPlanDoc[field] = steps.map((s, idx) => ({ ...s, order: idx + 1 }));
        await savedPlanDoc.save();
        return res.json({
          success: true,
          plan: await annotatePlanCatalogAvailability(savedPlanDoc),
        });
      }
    }

    return res.status(404).json({ message: 'Step not found in saved skincare plan' });
  } catch (err) {
    logger.error('DELETE /api/skincare-plan/steps failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to remove skincare plan step' });
  }
});

// GET /api/skincare-plan/routine-draft (Task 06 integration contract preview)
router.get('/routine-draft', auth, async (req, res) => {
  try {
    const savedPlanDoc = await SkincarePlan.findOne({ userId: req.user.id });
    if (!savedPlanDoc) {
      return res.status(404).json({
        message: 'Save a personalized skincare plan first before previewing the routine handoff contract.',
      });
    }
    const annotated = await annotatePlanCatalogAvailability(savedPlanDoc);
    return res.json({
      success: true,
      routineDraft: buildTask06RoutineDraft(annotated),
    });
  } catch (err) {
    logger.error('GET /api/skincare-plan/routine-draft failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to build routine draft contract' });
  }
});

module.exports = router;
