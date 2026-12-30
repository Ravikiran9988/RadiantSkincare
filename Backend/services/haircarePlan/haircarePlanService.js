const crypto = require('crypto');
const {
  HAIR_SUITABILITY,
  HAIRCARE_CATEGORIES,
  generateHairRecommendations,
} = require('../haircare/hairRecommendationEngine');
const {
  HAIR_BEGINNER_MODULES,
  buildHairUsageGuidance,
} = require('./haircareUsageEducationService');
const { buildHairSeasonalGuidance } = require('./haircareSeasonalService');
const { TASK06_HAIR_CONTRACT_VERSION } = require('../../models/HaircarePlan');

const ALLOWED_HAIR_CATEGORIES = HAIRCARE_CATEGORIES.map((c) => c.key);
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ALLOWED_ACTIVITY_TYPES = [
  'Wash Day',
  'Conditioning',
  'Deep Conditioning',
  'Gentle Detangling',
  'Moisture Maintenance',
  'Styling / Protective Care',
  'Scalp Care',
  'Hair Observation',
];

function makeId(prefix = 'step') {
  return `${prefix}-${crypto.randomBytes(3).toString('hex')}`;
}

/**
 * Computes flexible, non-universal washing schedule education based on scalp,
 * hair pattern, activity level, and user preference.
 */
function buildWashingSchedule(hairProfile, prefs = {}) {
  const scalp = hairProfile?.scalpType?.value || 'Unknown';
  const hairType = hairProfile?.hairType?.value || 'Unknown';
  const activity = prefs.activityLevel || '';
  const userPref = prefs.washFrequencyPreference || hairProfile?.preferences?.washFrequencyPreference || '';

  let suggestedRange = 'Every 2–4 days (flexible starting clue)';
  const reasons = [];

  if (scalp === 'Oily' || activity === 'high') {
    suggestedRange = 'Daily to every 2 days (as comfortable)';
    if (scalp === 'Oily') reasons.push('Self-reported oily scalp often feels fresher with more frequent gentle cleansing.');
    if (activity === 'high') reasons.push('Higher sweat/activity levels may encourage more frequent gentle washing.');
  } else if (hairType === 'Coily') {
    suggestedRange = 'Every 7–10 days (or weekly as comfortable)';
    reasons.push('Coily patterns often space washes out to help lengths stay comfortable and reduce tangling.');
  } else if (hairType === 'Curly' || scalp === 'Dry') {
    suggestedRange = 'Every 3–7 days (as comfortable)';
    if (hairType === 'Curly') reasons.push('Curly strands often do well with moderate spacing between washes.');
    if (scalp === 'Dry') reasons.push('Dry-feeling scalps often appreciate gentler, less frequent cleansing.');
  } else if (scalp === 'Combination' || hairType === 'Wavy') {
    suggestedRange = 'Every 2–4 days (as comfortable)';
    reasons.push('Balances root freshness with comfortable lengths.');
  } else if (scalp === 'Sensitive') {
    suggestedRange = 'Every 2–4 days with gentle cleansing (adjusted to comfort)';
    reasons.push('Gentle pacing avoids unnecessary irritation on reactive scalps.');
  } else {
    reasons.push('No universal wash schedule exists—observe how your scalp and ends feel after washing.');
  }

  return {
    suggestedRange,
    selectedFrequency: userPref || '',
    effectiveLabel: userPref || suggestedRange,
    reasons,
    note:
      'Washing frequency varies widely by person, climate, workouts, and styling products. Adjust freely based on comfort; this is general cosmetic guidance, not medical advice.',
  };
}

function resolveWashDays(selectedLabel, washingSchedule) {
  const key = String(selectedLabel || washingSchedule.suggestedRange || '').toLowerCase();
  if (key.includes('daily')) return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  if (key.includes('every other') || key.includes('every 2 days')) return ['Monday', 'Wednesday', 'Friday', 'Sunday'];
  if (key.includes('2-3') || key.includes('2–4') || key.includes('3–7')) return ['Monday', 'Thursday'];
  if (key.includes('less than weekly') || key.includes('7–10')) return ['Sunday'];
  return ['Monday', 'Thursday'];
}

function buildWeeklySchedule({ washDays, hairType, porosity, concerns, includeOptionalSteps, planComplexity }) {
  const activities = [];
  let count = 0;
  const push = (day, activityType, title, description, frequencyNote, isCore = false) => {
    count += 1;
    activities.push({
      activityId: `wk-${day.toLowerCase().slice(0, 3)}-${count}`,
      day,
      activityType,
      title,
      description,
      frequencyNote,
      isCore,
      isOptional: !isCore,
      isCustom: false,
    });
  };

  // Keep weekly planner calm and non-repetitive.
  if (washDays.length >= 7) {
    push('Monday', 'Wash Day', 'Gentle Wash & Condition (daily rhythm)', 'Follow your comfortable daily gentle cleanse and length-focused conditioning pattern.', 'Daily per preference', true);
  } else {
    for (const day of washDays.slice(0, 3)) {
      push(
        day,
        'Wash Day',
        'Wash Day (Shampoo & Conditioner)',
        'Gentle scalp-focused cleansing followed by mid-length to end conditioning.',
        `${washDays.length}x/week suggested`,
        true
      );
    }
  }

  if (planComplexity === 'balanced' && includeOptionalSteps) {
    const needsDeepCond =
      ['Curly', 'Coily'].includes(hairType) ||
      porosity === 'High' ||
      concerns.some((c) => ['Dryness', 'Rough texture', 'Breakage appearance', 'Difficulty maintaining moisture'].includes(c));

    if (needsDeepCond) {
      push(
        washDays[washDays.length - 1] || 'Sunday',
        'Deep Conditioning',
        'Optional Hair Mask / Deep Conditioning',
        'Swap regular conditioner for a richer mask occasionally per label instructions.',
        'Weekly or every other week',
        false
      );
    }

    const midDay = washDays.includes('Wednesday') ? 'Friday' : 'Wednesday';
    if (['Curly', 'Coily', 'Wavy'].includes(hairType) || concerns.includes('Tangling') || concerns.includes('Frizz')) {
      push(
        midDay,
        'Moisture Maintenance',
        'Light Between-Wash Refresh & Gentle Detangling',
        'Smooth stray frizz or gently detangle ends from bottom up if needed—avoid heavy layering.',
        'As needed between washes',
        false
      );
    }

    if (concerns.some((c) => ['Oily scalp appearance', 'Dry-feeling scalp', 'Product buildup'].includes(c))) {
      push(
        'Saturday',
        'Scalp Care',
        'Scalp Comfort Check',
        'Notice whether buildup, dryness, or sensitivity feels changed after your week of washes.',
        'Optional weekly check-in',
        false
      );
    }
  }

  push(
    'Sunday',
    'Hair Observation',
    'Quick Weekly Reflection',
    'Note how your scalp and hair lengths felt this week—keep changes slow and simple.',
    'Weekly reflection (non-tracked)',
    false
  );

  // Order nicely Monday -> Sunday.
  return activities.sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day));
}

function buildPlanSnapshot(hairProfile, recs) {
  const latest = Array.isArray(hairProfile?.assessmentHistory) && hairProfile.assessmentHistory.length > 0
    ? hairProfile.assessmentHistory[0]
    : null;
  return {
    hairType: recs.profileSummary.hairType,
    subcategory: recs.profileSummary.subcategory || '',
    porosity: recs.profileSummary.porosity,
    scalpType: recs.profileSummary.scalpType,
    concerns: recs.profileSummary.concerns,
    goals: recs.profileSummary.goals,
    hairProfileUpdatedAt: hairProfile?.updatedAt ? new Date(hairProfile.updatedAt).toISOString() : null,
    latestAssessmentId: latest?.assessmentId || null,
  };
}

/**
 * Generates a personalized, adaptable Haircare Plan built directly on top of
 * Task 04A's deterministic hair recommendation engine (zero duplicated rules).
 */
function generateHaircarePlan({
  hairProfile = null,
  planPreferences = {},
  weatherData = null,
  previousPlan = null,
  productsOverride = null,
} = {}) {
  const planComplexity = planPreferences.planComplexity === 'minimal' ? 'minimal' : 'balanced';
  const includeOptionalSteps =
    planPreferences.includeOptionalSteps !== undefined ? Boolean(planPreferences.includeOptionalSteps) : true;
  const fragrancePreference =
    planPreferences.fragrancePreference || hairProfile?.preferences?.fragrancePreference || 'no_preference';
  const knownSensitivities = Array.isArray(planPreferences.knownSensitivities)
    ? planPreferences.knownSensitivities
    : Array.isArray(hairProfile?.preferences?.knownSensitivities)
      ? hairProfile.preferences.knownSensitivities
      : [];

  const recs = generateHairRecommendations({
    hairProfile,
    overrides: {
      fragrancePreference,
      knownSensitivities,
    },
    productsOverride,
  });

  const { hairType, porosity, scalpType, concerns, hasCoreInfo } = recs.profileSummary;
  const washingSchedule = buildWashingSchedule(hairProfile, planPreferences);
  const seasonalGuidance = buildHairSeasonalGuidance({
    weather: weatherData,
    manualClimate: planPreferences.climatePreference || null,
  });

  const categoryRecMap = new Map(
    (recs.categoryRecommendations || []).map((item) => [item.category, item])
  );

  const makeStep = (order, group, category, stepName, isCore, nonPersonalized = false, extraWhy = '') => {
    const rec = categoryRecMap.get(category) || null;
    const usage = buildHairUsageGuidance(category, null);
    const CATEGORY_ALIAS = {
      Serum: 'Hair serum',
      'Scalp-care cosmetic products': 'Cosmetic scalp-care products',
    };
    const matchTarget = CATEGORY_ALIAS[category] || category;
    const matchingProduct = Array.isArray(recs.productRecommendations)
      ? recs.productRecommendations.find(
          (p) =>
            (p.category === category || p.category === matchTarget || p.canonicalCategory === matchTarget) &&
            p.suitability !== HAIR_SUITABILITY.NOT_RECOMMENDED
        )
      : null;

    return {
      stepId: `${group === 'wash_day' ? 'wd' : 'bw'}-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${isCore ? 'core' : 'opt'}`,
      order,
      group,
      category,
      stepName,
      isCore,
      isOptional: !isCore,
      isCustom: false,
      nonPersonalized,
      purpose: usage.purpose,
      whyRelevant: extraWhy || rec?.whyRelevant || `General ${category.toLowerCase()} guidance for a balanced routine.`,
      suggestedProductId: matchingProduct?.productId || null,
      suggestedProductName: matchingProduct?.productName || null,
      suitability: matchingProduct?.suitability || rec?.suitability || (hasCoreInfo ? HAIR_SUITABILITY.POSSIBLE_MATCH : HAIR_SUITABILITY.INSUFFICIENT_INFO),
      frequency: category === 'Shampoo' || category === 'Conditioner' ? washingSchedule.effectiveLabel : usage.frequency,
      usageGuidance: usage,
      precautions: [...new Set([...(rec?.usagePrecautions || []), ...(usage.precautions || [])])].slice(0, 5),
      whatToLookFor: usage.whatToLookFor,
    };
  };

  const washDaySteps = [
    makeStep(1, 'wash_day', 'Shampoo', 'Scalp Cleansing (Shampoo)', true, !hasCoreInfo),
    makeStep(2, 'wash_day', 'Conditioner', 'Length Conditioning (Conditioner)', true, !hasCoreInfo),
  ];
  const betweenWashSteps = [];
  const warnings = [];

  if (planComplexity === 'balanced' && includeOptionalSteps && hasCoreInfo) {
    let wdOrder = 3;
    if (categoryRecMap.has('Hair mask')) {
      washDaySteps.push(makeStep(wdOrder++, 'wash_day', 'Hair mask', 'Optional Deep Conditioning (Hair Mask)', false, false));
    }
    if (categoryRecMap.has('Leave-in conditioner')) {
      washDaySteps.push(makeStep(wdOrder++, 'wash_day', 'Leave-in conditioner', 'Optional Leave-In Conditioning', false, false));
    }
    if (categoryRecMap.has('Curl-care products') && categoryRecMap.get('Curl-care products').suitability !== HAIR_SUITABILITY.NOT_RECOMMENDED) {
      washDaySteps.push(makeStep(wdOrder++, 'wash_day', 'Curl-care products', 'Optional Curl / Wave Care', false, false));
    }

    let bwOrder = 1;
    if (categoryRecMap.has('Serum')) {
      betweenWashSteps.push(makeStep(bwOrder++, 'between_wash', 'Serum', 'Optional Frizz / Shine Smoothing Serum', false, false));
    }
    if (categoryRecMap.has('Hair oil')) {
      betweenWashSteps.push(makeStep(bwOrder++, 'between_wash', 'Hair oil', 'Optional Light Oil on Ends', false, false));
    }
    if (categoryRecMap.has('Scalp-care cosmetic products')) {
      betweenWashSteps.push(makeStep(bwOrder++, 'between_wash', 'Scalp-care cosmetic products', 'Optional Cosmetic Scalp Care', false, false));
    }
    if (categoryRecMap.has('Styling products') && betweenWashSteps.length < 3) {
      betweenWashSteps.push(makeStep(bwOrder++, 'between_wash', 'Styling products', 'Optional Light Styling Support', false, false));
    }
  }

  if (!hasCoreInfo) {
    warnings.push(
      'Your hair profile is incomplete or unknown, so this is a simple, non-personalized starter plan (shampoo + conditioner basics). Complete your Hair Profile or Guided Assessment to personalize it.'
    );
  }
  if (washDaySteps.length >= 5) {
    warnings.push('Optional wash-day steps are capped to keep care manageable—skip anything that feels unnecessary.');
  }

  const washDays = resolveWashDays(washingSchedule.selectedFrequency, washingSchedule);
  const weeklySchedule = buildWeeklySchedule({
    washDays,
    hairType,
    porosity,
    concerns,
    includeOptionalSteps,
    planComplexity,
  });

  const now = new Date();
  const history = Array.isArray(previousPlan?.history) ? [...previousPlan.history] : [];
  if (previousPlan) {
    history.unshift({
      version: previousPlan.version || 1,
      generatedAt: previousPlan.generatedAt || previousPlan.createdAt || now,
      savedAt: now,
      reason: 'regenerated',
      hairType: previousPlan.profileSnapshot?.hairType || 'Unknown',
      porosity: previousPlan.profileSnapshot?.porosity || 'Unknown',
      scalpType: previousPlan.profileSnapshot?.scalpType || 'Unknown',
      washFrequencyPreference: previousPlan.preferences?.washFrequencyPreference || '',
      weeklyActivityCount: Array.isArray(previousPlan.weeklySchedule) ? previousPlan.weeklySchedule.length : 0,
    });
  }

  return {
    version: previousPlan ? Number(previousPlan.version || 1) + 1 : 1,
    status: 'draft',
    generatedAt: now.toISOString(),
    task06ContractVersion: TASK06_HAIR_CONTRACT_VERSION,
    preferences: {
      planComplexity,
      includeOptionalSteps,
      washFrequencyPreference: washingSchedule.selectedFrequency,
      activityLevel: planPreferences.activityLevel || '',
      climatePreference: planPreferences.climatePreference || '',
      fragrancePreference,
      knownSensitivities,
    },
    profileSnapshot: buildPlanSnapshot(hairProfile, recs),
    washingSchedule,
    washDaySteps,
    betweenWashSteps,
    weeklySchedule,
    seasonalGuidance,
    productCatalogAvailable: recs.productCatalogAvailable,
    haircareProductCount: recs.haircareProductCount,
    warnings: [...new Set(warnings)],
    notices: recs.notices || [],
    history: history.slice(0, 10),
    beginnerEducation: HAIR_BEGINNER_MODULES,
    runtime: recs.runtime,
  };
}

function computeHairPlanOutdated(savedPlan, currentProfile) {
  if (!savedPlan || !savedPlan.profileSnapshot) {
    return { isOutdated: false, reasons: [] };
  }
  const snap = savedPlan.profileSnapshot;
  const reasons = [];

  const currType = currentProfile?.hairType?.value || 'Unknown';
  if (currType !== 'Unknown' && snap.hairType && currType !== snap.hairType) {
    reasons.push(`Hair type changed from ${snap.hairType} to ${currType}.`);
  }
  const currPorosity = currentProfile?.porosity?.value || 'Unknown';
  if (currPorosity !== 'Unknown' && snap.porosity && currPorosity !== snap.porosity) {
    reasons.push(`Porosity changed from ${snap.porosity} to ${currPorosity}.`);
  }
  const currScalp = currentProfile?.scalpType?.value || 'Unknown';
  if (currScalp !== 'Unknown' && snap.scalpType && currScalp !== snap.scalpType) {
    reasons.push(`Scalp type changed from ${snap.scalpType} to ${currScalp}.`);
  }
  const currConcerns = Array.isArray(currentProfile?.concerns)
    ? [...new Set(currentProfile.concerns.map((c) => c.value).filter(Boolean))].sort()
    : [];
  const snapConcerns = Array.isArray(snap.concerns) ? [...new Set(snap.concerns)].sort() : [];
  if (currConcerns.length > 0 && currConcerns.join('|') !== snapConcerns.join('|')) {
    reasons.push('Your hair concerns have changed since this plan was saved.');
  }
  const latestAssess = Array.isArray(currentProfile?.assessmentHistory) && currentProfile.assessmentHistory.length > 0
    ? currentProfile.assessmentHistory[0].assessmentId
    : null;
  if (latestAssess && latestAssess !== snap.latestAssessmentId) {
    reasons.push('A newer guided hair assessment is available since this plan was saved.');
  }

  return { isOutdated: reasons.length > 0, reasons };
}

function sanitizeHairStepList(rawSteps, group, hairProfile = null) {
  if (!Array.isArray(rawSteps)) {
    return { valid: false, error: `${group} steps must be an array` };
  }
  if (rawSteps.length > 8) {
    return { valid: false, error: `Maximum 8 ${group} steps allowed to keep plans manageable` };
  }
  const hairType = hairProfile?.hairType?.value || 'Unknown';
  const cleaned = [];
  for (let i = 0; i < rawSteps.length; i += 1) {
    const s = rawSteps[i];
    if (!s || typeof s !== 'object') {
      return { valid: false, error: `Invalid step entry at index ${i}` };
    }
    const category = typeof s.category === 'string' ? s.category.trim() : '';
    if (!ALLOWED_HAIR_CATEGORIES.includes(category)) {
      return { valid: false, error: `Invalid category "${category}". Allowed: ${ALLOWED_HAIR_CATEGORIES.join(', ')}` };
    }
    if (hairType === 'Straight' && category === 'Curl-care products') {
      return {
        valid: false,
        error: 'Curl-care products conflict with the recommendation rule for Straight hair and cannot be added automatically.',
      };
    }
    const stepName = typeof s.stepName === 'string' ? s.stepName.trim().slice(0, 120) : '';
    if (!stepName) return { valid: false, error: 'stepName is required' };

    const usage = buildHairUsageGuidance(category, null);
    cleaned.push({
      stepId: typeof s.stepId === 'string' && s.stepId.trim() ? s.stepId.trim().slice(0, 80) : makeId('step'),
      order: i + 1,
      group,
      category,
      stepName,
      isCore: Boolean(s.isCore),
      isOptional: s.isCore ? false : s.isOptional !== false,
      isCustom: Boolean(s.isCustom),
      nonPersonalized: Boolean(s.nonPersonalized),
      purpose: typeof s.purpose === 'string' && s.purpose.trim() ? s.purpose.trim().slice(0, 400) : usage.purpose,
      whyRelevant: typeof s.whyRelevant === 'string' ? s.whyRelevant.trim().slice(0, 500) : '',
      suggestedProductId: null,
      suggestedProductName: null,
      suitability: typeof s.suitability === 'string' ? s.suitability.slice(0, 120) : null,
      frequency: typeof s.frequency === 'string' && s.frequency.trim() ? s.frequency.trim().slice(0, 160) : usage.frequency,
      usageGuidance: usage,
      precautions: Array.isArray(s.precautions) ? s.precautions.filter((p) => typeof p === 'string').slice(0, 6) : usage.precautions,
      whatToLookFor: usage.whatToLookFor,
    });
  }
  return { valid: true, steps: cleaned };
}

function sanitizeWeeklySchedule(rawList) {
  if (!Array.isArray(rawList)) return { valid: false, error: 'weeklySchedule must be an array' };
  if (rawList.length > 14) return { valid: false, error: 'Maximum 14 weekly activities allowed' };
  const cleaned = [];
  for (let i = 0; i < rawList.length; i += 1) {
    const item = rawList[i];
    if (!item || typeof item !== 'object') return { valid: false, error: `Invalid weekly activity at index ${i}` };
    if (!WEEKDAYS.includes(item.day)) return { valid: false, error: `Invalid day "${item.day}"` };
    const title = typeof item.title === 'string' ? item.title.trim().slice(0, 120) : '';
    if (!title) return { valid: false, error: 'Weekly activity title is required' };
    const activityType = ALLOWED_ACTIVITY_TYPES.includes(item.activityType)
      ? item.activityType
      : 'Hair Observation';
    cleaned.push({
      activityId:
        typeof item.activityId === 'string' && item.activityId.trim()
          ? item.activityId.trim().slice(0, 80)
          : makeId('wk'),
      day: item.day,
      activityType,
      title,
      description: typeof item.description === 'string' ? item.description.trim().slice(0, 400) : '',
      frequencyNote: typeof item.frequencyNote === 'string' ? item.frequencyNote.trim().slice(0, 160) : '',
      isCore: Boolean(item.isCore),
      isOptional: item.isCore ? false : item.isOptional !== false,
      isCustom: Boolean(item.isCustom),
    });
  }
  return {
    valid: true,
    activities: cleaned.sort((a, b) => WEEKDAYS.indexOf(a.day) - WEEKDAYS.indexOf(b.day)),
  };
}

/**
 * Shared Task 06 Integration Contract (`haircare-plan-to-routine-v1`).
 * Mirrors SkincarePlan's `skincare-plan-to-routine-v1` structure without
 * creating tracked checklists, calendars, streaks, or reminders.
 */
function buildTask06HairRoutineDraft(savedPlan) {
  if (!savedPlan) return null;
  const raw = typeof savedPlan.toObject === 'function' ? savedPlan.toObject({ depopulate: true }) : savedPlan;
  const planId = String(raw._id || raw.id || '');

  const mapStep = (s) => ({
    sourceDomain: 'haircare',
    sourcePlanId: planId,
    sourcePlanVersion: raw.version || 1,
    stepId: s.stepId,
    group: s.group,
    category: s.category,
    stepTitle: s.stepName,
    frequency: s.frequency || '',
    productId: s.suggestedProductId || null,
    productName: s.suggestedProductName || null,
    instructions: s.usageGuidance?.manufacturerInstructions || s.usageGuidance?.generalGuidance || '',
    precautions: Array.isArray(s.precautions) ? s.precautions : [],
    isRequired: Boolean(s.isCore),
    isOptional: Boolean(s.isOptional),
    trackingState: 'not_started',
    trackingEnabled: false,
  });

  return {
    contractVersion: TASK06_HAIR_CONTRACT_VERSION,
    sourceDomain: 'haircare',
    sourcePlanId: planId,
    sourcePlanVersion: raw.version || 1,
    generatedAt: raw.generatedAt || null,
    trackingCreated: false,
    note:
      'Integration contract preview for future Routine Management (Task 06). Daily completion checklists, calendars, streaks, and reminders are not created by Task 04B.',
    steps: [
      ...(Array.isArray(raw.washDaySteps) ? raw.washDaySteps.map(mapStep) : []),
      ...(Array.isArray(raw.betweenWashSteps) ? raw.betweenWashSteps.map(mapStep) : []),
    ],
    weeklySuggestedActivities: Array.isArray(raw.weeklySchedule) ? raw.weeklySchedule : [],
  };
}

module.exports = {
  ALLOWED_HAIR_CATEGORIES,
  ALLOWED_ACTIVITY_TYPES,
  WEEKDAYS,
  TASK06_HAIR_CONTRACT_VERSION,
  buildWashingSchedule,
  generateHaircarePlan,
  computeHairPlanOutdated,
  sanitizeHairStepList,
  sanitizeWeeklySchedule,
  buildTask06HairRoutineDraft,
};
