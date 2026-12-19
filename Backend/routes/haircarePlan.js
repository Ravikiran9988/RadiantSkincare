const express = require('express');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const HairProfile = require('../models/HairProfile');
const HaircarePlan = require('../models/HaircarePlan');
const {
  HAIR_PLAN_COMPLEXITIES,
  HAIR_ACTIVITY_LEVELS,
  TASK06_HAIR_CONTRACT_VERSION,
} = require('../models/HaircarePlan');
const {
  ALLOWED_HAIR_CATEGORIES,
  ALLOWED_ACTIVITY_TYPES,
  WEEKDAYS,
  generateHaircarePlan,
  computeHairPlanOutdated,
  sanitizeHairStepList,
  sanitizeWeeklySchedule,
  buildTask06HairRoutineDraft,
} = require('../services/haircarePlan/haircarePlanService');
const { HAIR_BEGINNER_MODULES, HAIR_CATEGORY_USAGE } = require('../services/haircarePlan/haircareUsageEducationService');
const { buildHairSeasonalGuidance } = require('../services/haircarePlan/haircareSeasonalService');
const { hasHairProfileData } = require('../services/haircare/hairProfileService');

const router = express.Router();
const ALLOWED_CLIMATES = ['', 'hot', 'humid', 'dry', 'cold', 'mild'];
const ALLOWED_FRAGRANCE = ['no_preference', 'fragrance_free'];

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

function validateHairPlanPrefs(raw = {}, fallback = {}) {
  const input = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const errors = {};
  const prefs = {
    planComplexity: fallback.planComplexity || 'balanced',
    includeOptionalSteps: fallback.includeOptionalSteps !== undefined ? Boolean(fallback.includeOptionalSteps) : true,
    washFrequencyPreference: fallback.washFrequencyPreference || '',
    activityLevel: fallback.activityLevel || '',
    climatePreference: fallback.climatePreference || '',
    fragrancePreference: fallback.fragrancePreference || 'no_preference',
    knownSensitivities: Array.isArray(fallback.knownSensitivities) ? fallback.knownSensitivities : [],
  };

  if (input.planComplexity !== undefined) {
    if (!HAIR_PLAN_COMPLEXITIES.includes(input.planComplexity)) {
      errors.planComplexity = `planComplexity must be one of: ${HAIR_PLAN_COMPLEXITIES.join(', ')}`;
    } else prefs.planComplexity = input.planComplexity;
  }

  if (input.includeOptionalSteps !== undefined) {
    if (typeof input.includeOptionalSteps !== 'boolean') {
      errors.includeOptionalSteps = 'includeOptionalSteps must be a boolean';
    } else prefs.includeOptionalSteps = input.includeOptionalSteps;
  }

  if (input.washFrequencyPreference !== undefined) {
    if (typeof input.washFrequencyPreference !== 'string' || input.washFrequencyPreference.trim().length > 40) {
      errors.washFrequencyPreference = 'washFrequencyPreference must be text up to 40 characters';
    } else prefs.washFrequencyPreference = input.washFrequencyPreference.trim();
  }

  if (input.activityLevel !== undefined) {
    if (!HAIR_ACTIVITY_LEVELS.includes(input.activityLevel)) {
      errors.activityLevel = `activityLevel must be empty or one of: ${HAIR_ACTIVITY_LEVELS.filter(Boolean).join(', ')}`;
    } else prefs.activityLevel = input.activityLevel;
  }

  if (input.climatePreference !== undefined) {
    const val = typeof input.climatePreference === 'string' ? input.climatePreference.trim().toLowerCase() : null;
    if (val === null || !ALLOWED_CLIMATES.includes(val)) {
      errors.climatePreference = `climatePreference must be empty or one of: ${ALLOWED_CLIMATES.filter(Boolean).join(', ')}`;
    } else prefs.climatePreference = val;
  }

  if (input.fragrancePreference !== undefined) {
    if (!ALLOWED_FRAGRANCE.includes(input.fragrancePreference)) {
      errors.fragrancePreference = `fragrancePreference must be one of: ${ALLOWED_FRAGRANCE.join(', ')}`;
    } else prefs.fragrancePreference = input.fragrancePreference;
  }

  if (input.knownSensitivities !== undefined) {
    if (Array.isArray(input.knownSensitivities)) {
      prefs.knownSensitivities = input.knownSensitivities
        .filter((s) => typeof s === 'string' && s.trim())
        .map((s) => s.trim().slice(0, 80))
        .slice(0, 20);
    } else if (typeof input.knownSensitivities === 'string') {
      prefs.knownSensitivities = input.knownSensitivities
        .split(',')
        .map((s) => s.trim().slice(0, 80))
        .filter(Boolean)
        .slice(0, 20);
    } else {
      errors.knownSensitivities = 'knownSensitivities must be an array or comma-separated string';
    }
  }

  return { valid: Object.keys(errors).length === 0, errors, preferences: prefs };
}

function sanitizeWeather(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.isLiveWeather !== true) return null;
  return {
    isLiveWeather: true,
    source: typeof raw.source === 'string' ? raw.source.slice(0, 40) : 'openweathermap',
    location: typeof raw.location === 'string' ? raw.location.slice(0, 80) : null,
    temperatureC: raw.temperatureC !== null && Number.isFinite(Number(raw.temperatureC)) ? Number(raw.temperatureC) : null,
    humidity: raw.humidity !== null && Number.isFinite(Number(raw.humidity)) ? Number(raw.humidity) : null,
    condition: typeof raw.condition === 'string' ? raw.condition.slice(0, 40) : null,
    climateCategory: typeof raw.climateCategory === 'string' ? raw.climateCategory.slice(0, 20) : null,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt.slice(0, 40) : null,
  };
}

// GET /api/haircare-plan/education
router.get('/education', auth, (_req, res) => {
  return res.json({
    success: true,
    allowedCategories: ALLOWED_HAIR_CATEGORIES,
    allowedActivityTypes: ALLOWED_ACTIVITY_TYPES,
    weekdays: WEEKDAYS,
    usageDefaults: HAIR_CATEGORY_USAGE,
    modules: HAIR_BEGINNER_MODULES,
    task06ContractVersion: TASK06_HAIR_CONTRACT_VERSION,
  });
});

// GET /api/haircare-plan
router.get('/', auth, async (req, res) => {
  try {
    const [hairProfileDoc, savedPlanDoc] = await Promise.all([
      HairProfile.findOne({ userId: req.user.id }),
      HaircarePlan.findOne({ userId: req.user.id }),
    ]);
    const hairProfile = toPlain(hairProfileDoc);
    const profileOverview = {
      hasHairProfile: hasHairProfileData(hairProfileDoc),
      hairType: hairProfile?.hairType || { value: 'Unknown', subcategory: '', origin: 'unknown' },
      porosity: hairProfile?.porosity || { value: 'Unknown', origin: 'unknown' },
      scalpType: hairProfile?.scalpType || { value: 'Unknown', origin: 'unknown' },
      concerns: Array.isArray(hairProfile?.concerns) ? hairProfile.concerns : [],
      goals: Array.isArray(hairProfile?.preferences?.goals) ? hairProfile.preferences.goals : [],
    };

    if (savedPlanDoc) {
      const saved = { ...toPlain(savedPlanDoc), id: String(savedPlanDoc._id || '') };
      const drift = computeHairPlanOutdated(saved, hairProfile);
      return res.json({
        success: true,
        hasSavedPlan: true,
        plan: saved,
        isOutdated: drift.isOutdated,
        outdatedReasons: drift.reasons,
        profileOverview,
        allowedCategories: ALLOWED_HAIR_CATEGORIES,
        allowedActivityTypes: ALLOWED_ACTIVITY_TYPES,
        weekdays: WEEKDAYS,
        beginnerEducation: HAIR_BEGINNER_MODULES,
      });
    }

    const preview = generateHaircarePlan({ hairProfile, planPreferences: {} });
    return res.json({
      success: true,
      hasSavedPlan: false,
      plan: preview,
      isOutdated: false,
      outdatedReasons: [],
      profileOverview,
      allowedCategories: ALLOWED_HAIR_CATEGORIES,
      allowedActivityTypes: ALLOWED_ACTIVITY_TYPES,
      weekdays: WEEKDAYS,
      beginnerEducation: HAIR_BEGINNER_MODULES,
    });
  } catch (err) {
    logger.error('GET /api/haircare-plan failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load haircare plan' });
  }
});

// POST /api/haircare-plan/generate
router.post('/generate', auth, async (req, res) => {
  try {
    const [hairProfileDoc, savedPlanDoc] = await Promise.all([
      HairProfile.findOne({ userId: req.user.id }),
      HaircarePlan.findOne({ userId: req.user.id }),
    ]);
    const hairProfile = toPlain(hairProfileDoc);
    const savedPlain = toPlain(savedPlanDoc);

    const prefCheck = validateHairPlanPrefs(req.body?.preferences || req.body || {}, savedPlain?.preferences || {
      washFrequencyPreference: hairProfile?.preferences?.washFrequencyPreference || '',
      fragrancePreference: hairProfile?.preferences?.fragrancePreference || 'no_preference',
      knownSensitivities: hairProfile?.preferences?.knownSensitivities || [],
    });
    if (!prefCheck.valid) {
      return res.status(400).json({ message: 'Invalid haircare plan preferences', errors: prefCheck.errors });
    }

    const generated = generateHaircarePlan({
      hairProfile,
      planPreferences: prefCheck.preferences,
      weatherData: sanitizeWeather(req.body?.weatherData),
      previousPlan: savedPlain,
    });

    if (req.body?.save === true) {
      const saved = await HaircarePlan.findOneAndUpdate(
        { userId: req.user.id },
        {
          $set: {
            userId: req.user.id,
            version: generated.version,
            status: 'saved',
            generatedAt: new Date(generated.generatedAt),
            task06ContractVersion: TASK06_HAIR_CONTRACT_VERSION,
            preferences: generated.preferences,
            profileSnapshot: generated.profileSnapshot,
            washingSchedule: generated.washingSchedule,
            washDaySteps: generated.washDaySteps,
            betweenWashSteps: generated.betweenWashSteps,
            weeklySchedule: generated.weeklySchedule,
            seasonalGuidance: generated.seasonalGuidance,
            warnings: generated.warnings,
            notices: generated.notices,
            history: generated.history,
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
      return res.json({
        success: true,
        saved: true,
        plan: { ...toPlain(saved), id: String(saved._id || '') },
        beginnerEducation: HAIR_BEGINNER_MODULES,
      });
    }

    return res.json({
      success: true,
      saved: false,
      plan: generated,
      beginnerEducation: HAIR_BEGINNER_MODULES,
    });
  } catch (err) {
    logger.error('POST /api/haircare-plan/generate failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to generate haircare plan' });
  }
});

// PUT /api/haircare-plan (save customized plan)
router.put('/', auth, async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const [hairProfileDoc, savedPlanDoc] = await Promise.all([
      HairProfile.findOne({ userId: req.user.id }),
      HaircarePlan.findOne({ userId: req.user.id }),
    ]);
    const hairProfile = toPlain(hairProfileDoc);
    const savedPlain = toPlain(savedPlanDoc);

    const prefCheck = validateHairPlanPrefs(body.preferences || {}, savedPlain?.preferences || {});
    if (!prefCheck.valid) {
      return res.status(400).json({ message: 'Invalid haircare plan preferences', errors: prefCheck.errors });
    }

    const wdCheck = sanitizeHairStepList(body.washDaySteps, 'wash_day', hairProfile);
    if (!wdCheck.valid) return res.status(400).json({ message: wdCheck.error });

    const bwCheck = sanitizeHairStepList(body.betweenWashSteps || [], 'between_wash', hairProfile);
    if (!bwCheck.valid) return res.status(400).json({ message: bwCheck.error });

    const wkCheck = sanitizeWeeklySchedule(body.weeklySchedule || []);
    if (!wkCheck.valid) return res.status(400).json({ message: wkCheck.error });

    const seasonalGuidance = buildHairSeasonalGuidance({
      weather: sanitizeWeather(body.weatherData),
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
        hairType: savedPlain.profileSnapshot?.hairType || 'Unknown',
        porosity: savedPlain.profileSnapshot?.porosity || 'Unknown',
        scalpType: savedPlain.profileSnapshot?.scalpType || 'Unknown',
        washFrequencyPreference: savedPlain.preferences?.washFrequencyPreference || '',
        weeklyActivityCount: Array.isArray(savedPlain.weeklySchedule) ? savedPlain.weeklySchedule.length : 0,
      });
    }

    const saved = await HaircarePlan.findOneAndUpdate(
      { userId: req.user.id },
      {
        $set: {
          userId: req.user.id,
          version: nextVersion,
          status: 'saved',
          generatedAt: body.generatedAt ? new Date(body.generatedAt) : now,
          task06ContractVersion: TASK06_HAIR_CONTRACT_VERSION,
          preferences: prefCheck.preferences,
          profileSnapshot: body.profileSnapshot || savedPlain?.profileSnapshot || {},
          washingSchedule: body.washingSchedule || savedPlain?.washingSchedule || {},
          washDaySteps: wdCheck.steps,
          betweenWashSteps: bwCheck.steps,
          weeklySchedule: wkCheck.activities,
          seasonalGuidance,
          warnings: Array.isArray(body.warnings) ? body.warnings.filter((w) => typeof w === 'string').slice(0, 10) : [],
          notices: Array.isArray(body.notices) ? body.notices.filter((n) => typeof n === 'string').slice(0, 10) : [],
          history: history.slice(0, 10),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    return res.json({
      success: true,
      message: 'Haircare plan saved.',
      plan: { ...toPlain(saved), id: String(saved._id || '') },
    });
  } catch (err) {
    logger.error('PUT /api/haircare-plan failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save haircare plan' });
  }
});

// PATCH /api/haircare-plan/preferences
router.patch('/preferences', auth, async (req, res) => {
  try {
    const savedPlanDoc = await HaircarePlan.findOne({ userId: req.user.id });
    if (!savedPlanDoc) {
      return res.status(404).json({ message: 'No saved haircare plan found. Generate and save a plan first.' });
    }
    const prefCheck = validateHairPlanPrefs(req.body || {}, toPlain(savedPlanDoc).preferences || {});
    if (!prefCheck.valid) {
      return res.status(400).json({ message: 'Invalid haircare plan preferences', errors: prefCheck.errors });
    }
    savedPlanDoc.preferences = prefCheck.preferences;
    if (prefCheck.preferences.climatePreference) {
      savedPlanDoc.seasonalGuidance = buildHairSeasonalGuidance({
        manualClimate: prefCheck.preferences.climatePreference,
      });
    }
    await savedPlanDoc.save();
    return res.json({
      success: true,
      message: 'Preferences updated. Regenerate to refresh suggested steps and schedule.',
      plan: { ...toPlain(savedPlanDoc), id: String(savedPlanDoc._id || '') },
    });
  } catch (err) {
    logger.error('PATCH /api/haircare-plan/preferences failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to update preferences' });
  }
});

// POST /api/haircare-plan/steps (adds optional wash-day, between-wash, or weekly activity)
router.post('/steps', auth, async (req, res) => {
  try {
    const { target = 'wash_day', category, stepName, day, activityType, title, description } = req.body || {};
    const [hairProfileDoc, savedPlanDoc] = await Promise.all([
      HairProfile.findOne({ userId: req.user.id }),
      HaircarePlan.findOne({ userId: req.user.id }),
    ]);
    if (!savedPlanDoc) {
      return res.status(404).json({ message: 'No saved haircare plan found. Save a plan first.' });
    }

    if (target === 'weekly') {
      const current = Array.isArray(savedPlanDoc.weeklySchedule)
        ? savedPlanDoc.weeklySchedule.map((a) => (typeof a.toObject === 'function' ? a.toObject() : a))
        : [];
      const wkCheck = sanitizeWeeklySchedule([
        ...current,
        { day, activityType, title, description, isCore: false, isOptional: true, isCustom: true },
      ]);
      if (!wkCheck.valid) return res.status(400).json({ message: wkCheck.error });
      savedPlanDoc.weeklySchedule = wkCheck.activities;
      await savedPlanDoc.save();
      return res.status(201).json({
        success: true,
        plan: { ...toPlain(savedPlanDoc), id: String(savedPlanDoc._id || '') },
      });
    }

    if (!['wash_day', 'between_wash'].includes(target)) {
      return res.status(400).json({ message: 'target must be wash_day, between_wash, or weekly' });
    }

    const field = target === 'wash_day' ? 'washDaySteps' : 'betweenWashSteps';
    const current = Array.isArray(savedPlanDoc[field])
      ? savedPlanDoc[field].map((s) => (typeof s.toObject === 'function' ? s.toObject() : s))
      : [];
    const check = sanitizeHairStepList(
      [...current, { category, stepName, isCore: false, isOptional: true, isCustom: true }],
      target,
      toPlain(hairProfileDoc)
    );
    if (!check.valid) return res.status(400).json({ message: check.error });
    savedPlanDoc[field] = check.steps;
    await savedPlanDoc.save();
    return res.status(201).json({
      success: true,
      plan: { ...toPlain(savedPlanDoc), id: String(savedPlanDoc._id || '') },
    });
  } catch (err) {
    logger.error('POST /api/haircare-plan/steps failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to add haircare plan step' });
  }
});

// DELETE /api/haircare-plan/steps/:stepId (removes optional step or weekly activity; protects core steps)
router.delete('/steps/:stepId', auth, async (req, res) => {
  try {
    const id = String(req.params.stepId || '').trim();
    const savedPlanDoc = await HaircarePlan.findOne({ userId: req.user.id });
    if (!savedPlanDoc) {
      return res.status(404).json({ message: 'No saved haircare plan found.' });
    }

    for (const field of ['washDaySteps', 'betweenWashSteps']) {
      const steps = Array.isArray(savedPlanDoc[field])
        ? savedPlanDoc[field].map((s) => (typeof s.toObject === 'function' ? s.toObject() : s))
        : [];
      const idx = steps.findIndex((s) => s.stepId === id);
      if (idx >= 0) {
        if (steps[idx].isCore) {
          return res.status(400).json({ message: 'Core wash-day steps (shampoo and conditioner) cannot be removed.' });
        }
        steps.splice(idx, 1);
        savedPlanDoc[field] = steps.map((s, i) => ({ ...s, order: i + 1 }));
        await savedPlanDoc.save();
        return res.json({ success: true, plan: { ...toPlain(savedPlanDoc), id: String(savedPlanDoc._id || '') } });
      }
    }

    const wk = Array.isArray(savedPlanDoc.weeklySchedule)
      ? savedPlanDoc.weeklySchedule.map((a) => (typeof a.toObject === 'function' ? a.toObject() : a))
      : [];
    const wkIdx = wk.findIndex((a) => a.activityId === id);
    if (wkIdx >= 0) {
      if (wk[wkIdx].isCore) {
        return res.status(400).json({ message: 'Core wash-day activities cannot be removed from the weekly outline.' });
      }
      wk.splice(wkIdx, 1);
      savedPlanDoc.weeklySchedule = wk;
      await savedPlanDoc.save();
      return res.json({ success: true, plan: { ...toPlain(savedPlanDoc), id: String(savedPlanDoc._id || '') } });
    }

    return res.status(404).json({ message: 'Step or weekly activity not found in saved haircare plan' });
  } catch (err) {
    logger.error('DELETE /api/haircare-plan/steps failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to remove step from haircare plan' });
  }
});

// GET /api/haircare-plan/routine-draft (Task 06 handoff contract)
router.get('/routine-draft', auth, async (req, res) => {
  try {
    const savedPlanDoc = await HaircarePlan.findOne({ userId: req.user.id });
    if (!savedPlanDoc) {
      return res.status(404).json({ message: 'Save a haircare plan first before previewing the Task 06 handoff.' });
    }
    return res.json({
      success: true,
      routineDraft: buildTask06HairRoutineDraft(savedPlanDoc),
    });
  } catch (err) {
    logger.error('GET /api/haircare-plan/routine-draft failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to build haircare routine draft' });
  }
});

module.exports = router;
