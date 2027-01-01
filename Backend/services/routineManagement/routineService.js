const crypto = require('node:crypto');
const {
  ROUTINE_TYPES,
  ROUTINE_TIME_SLOTS,
  WEEKDAY_NAMES,
} = require('../../models/TrackedRoutine');
const { getUnifiedCatalog } = require('../productIntelligence/catalogSchema');
const { analyzeIngredientList } = require('../productIntelligence/ingredientAnalyzerService');
const { checkIngredientsCompatibility } = require('../productIntelligence/compatibilityRulesEngine');
const { getLocalDateParts, getWeekdayForDateKey, listDateKeysInRange } = require('./timezoneUtils');

function makeRoutineStepId(prefix = 'step') {
  return `${prefix}-${crypto.randomBytes(4).toString('hex')}`;
}

function sanitizeSteps(rawSteps = []) {
  if (!Array.isArray(rawSteps)) return [];
  return rawSteps
    .filter((s) => s && typeof s.title === 'string' && s.title.trim())
    .slice(0, 40)
    .map((s, idx) => ({
      stepId: typeof s.stepId === 'string' && s.stepId.trim() ? s.stepId.trim().slice(0, 80) : makeRoutineStepId(),
      order: idx + 1,
      title: s.title.trim().slice(0, 160),
      category: typeof s.category === 'string' && s.category.trim() ? s.category.trim().slice(0, 80) : 'General',
      timeOfDay: ROUTINE_TIME_SLOTS.includes(s.timeOfDay) ? s.timeOfDay : 'custom',
      productId: typeof s.productId === 'string' && s.productId.trim() ? s.productId.trim().slice(0, 60) : null,
      shelfItemId: s.shelfItemId || null,
      productName: typeof s.productName === 'string' && s.productName.trim() ? s.productName.trim().slice(0, 160) : null,
      instructions: typeof s.instructions === 'string' ? s.instructions.trim().slice(0, 1000) : '',
      frequency: typeof s.frequency === 'string' ? s.frequency.trim().slice(0, 120) : '',
      precautions: Array.isArray(s.precautions)
        ? s.precautions.filter((p) => typeof p === 'string' && p.trim()).map((p) => p.trim().slice(0, 400)).slice(0, 10)
        : [],
      isCore: Boolean(s.isCore),
      isOptional: s.isCore ? false : s.isOptional !== false,
      sourceStepId: typeof s.sourceStepId === 'string' && s.sourceStepId.trim() ? s.sourceStepId.trim().slice(0, 80) : null,
    }));
}

function sanitizeScheduledDays(days) {
  if (!Array.isArray(days) || days.length === 0) return [...WEEKDAY_NAMES];
  const valid = [...new Set(days.filter((d) => WEEKDAY_NAMES.includes(d)))];
  return valid.length > 0 ? valid : [...WEEKDAY_NAMES];
}

function buildRoutineDraftFromSkincareContract(contractDraft, { timeFilter = 'all' } = {}) {
  if (!contractDraft || !Array.isArray(contractDraft.steps)) return null;
  const filtered = contractDraft.steps.filter((s) =>
    timeFilter === 'AM' ? s.timeOfDay === 'AM' : timeFilter === 'PM' ? s.timeOfDay === 'PM' : true
  );
  return {
    name:
      timeFilter === 'AM'
        ? 'Morning Skincare Routine'
        : timeFilter === 'PM'
          ? 'Evening Skincare Routine'
          : 'Personalized Skincare Routine',
    type: 'skincare',
    description: 'Converted from your saved personalized skincare plan. Review and edit before activating.',
    timeOfDay: timeFilter === 'AM' ? 'AM' : timeFilter === 'PM' ? 'PM' : 'AM | PM',
    preferredTime: timeFilter === 'PM' ? '21:00' : '08:00',
    scheduledDays: [...WEEKDAY_NAMES],
    sourcePlanType: 'skincare',
    sourcePlanId: contractDraft.sourcePlanId || null,
    sourcePlanVersion: contractDraft.sourcePlanVersion || 1,
    sourceContractVersion: contractDraft.contractVersion || 'skincare-plan-to-routine-v1',
    steps: filtered.map((s, idx) => ({
      stepId: makeRoutineStepId('sk'),
      order: idx + 1,
      title: s.stepTitle || `${s.category} Step`,
      category: s.category || 'General',
      timeOfDay: s.timeOfDay === 'AM' || s.timeOfDay === 'PM' ? s.timeOfDay : 'AM | PM',
      productId: s.productId || null,
      productName: s.productName || null,
      instructions: s.usageNotes || '',
      frequency: s.frequency || 'Follow product label directions.',
      precautions: Array.isArray(s.precautions) ? s.precautions : [],
      isCore: Boolean(s.isCore),
      isOptional: Boolean(s.isOptional),
      sourceStepId: s.sourceStepId || null,
    })),
  };
}

function buildRoutineDraftFromHaircareContract(contractDraft, { groupFilter = 'all' } = {}) {
  if (!contractDraft || !Array.isArray(contractDraft.steps)) return null;
  const filtered = contractDraft.steps.filter((s) =>
    groupFilter === 'wash_day'
      ? s.group === 'wash_day'
      : groupFilter === 'between_wash'
        ? s.group === 'between_wash'
        : true
  );
  const washDaysFromWeekly = Array.isArray(contractDraft.weeklySuggestedActivities)
    ? [...new Set(
        contractDraft.weeklySuggestedActivities
          .filter((a) => String(a.activityType || '').toLowerCase().includes('wash'))
          .map((a) => String(a.day || '').slice(0, 3))
          .filter((d) => WEEKDAY_NAMES.includes(d))
      )]
    : [];

  return {
    name:
      groupFilter === 'wash_day'
        ? 'Hair Wash-Day Routine'
        : groupFilter === 'between_wash'
          ? 'Between-Wash Haircare Routine'
          : 'Personalized Haircare Routine',
    type: 'haircare',
    description: 'Converted from your saved personalized haircare plan. Review and edit before activating.',
    timeOfDay: groupFilter === 'between_wash' ? 'between_wash' : 'wash_day',
    preferredTime: '09:00',
    scheduledDays: washDaysFromWeekly.length > 0 ? washDaysFromWeekly : ['Sun', 'Wed'],
    sourcePlanType: 'haircare',
    sourcePlanId: contractDraft.sourcePlanId || null,
    sourcePlanVersion: contractDraft.sourcePlanVersion || 1,
    sourceContractVersion: contractDraft.contractVersion || 'haircare-plan-to-routine-v1',
    steps: filtered.map((s, idx) => ({
      stepId: makeRoutineStepId('hr'),
      order: idx + 1,
      title: s.stepTitle || `${s.category} Step`,
      category: s.category || 'General',
      timeOfDay: s.group === 'between_wash' ? 'between_wash' : 'wash_day',
      productId: s.productId || null,
      productName: s.productName || null,
      instructions: s.instructions || '',
      frequency: s.frequency || '',
      precautions: Array.isArray(s.precautions) ? s.precautions : [],
      isCore: Boolean(s.isRequired),
      isOptional: Boolean(s.isOptional),
      sourceStepId: s.stepId || null,
    })),
  };
}

function isRoutineSourceOutdated(routine, { skincarePlan, haircarePlan } = {}) {
  if (!routine?.sourcePlanType || !routine?.sourcePlanVersion) return false;
  if (routine.sourcePlanType === 'skincare' && skincarePlan) {
    return Number(skincarePlan.version || 1) > Number(routine.sourcePlanVersion);
  }
  if (routine.sourcePlanType === 'haircare' && haircarePlan) {
    return Number(haircarePlan.version || 1) > Number(routine.sourcePlanVersion);
  }
  return false;
}

/**
 * Reuses Task 05 ingredient analyzer & compatibility rules engine
 * to inspect products inside a routine without duplicating compatibility logic.
 */
async function checkRoutineIntelligence(steps = [], { userExclusions = [], isSensitive = false } = {}) {
  const catalog = await getUnifiedCatalog();
  const byId = new Map(catalog.map((p) => [p.productId.toUpperCase(), p]));

  const listedIngredients = [];
  const exclusionAlerts = [];
  const usageNotes = [];
  const unverifiedSteps = [];

  for (const step of steps) {
    const product = step.productId ? byId.get(String(step.productId).toUpperCase()) : null;
    if (product && Array.isArray(product.keyIngredients) && product.keyIngredients.length > 0) {
      for (const ing of product.keyIngredients) listedIngredients.push(ing);
      const anal = analyzeIngredientList(product.keyIngredients, {
        domain: product.domain,
        userExclusions,
      });
      if (anal.valid && anal.exclusionMatches?.length > 0) {
        for (const m of anal.exclusionMatches) {
          exclusionAlerts.push({
            stepId: step.stepId,
            stepTitle: step.title,
            excluded: m.excluded,
            matched: m.matched,
          });
        }
      }
      if (product.usageInstructions) {
        usageNotes.push({ stepTitle: step.title, guidance: product.usageInstructions });
      }
    } else if (step.productId || step.shelfItemId) {
      unverifiedSteps.push(step.title);
    }
  }

  const uniqueIngredients = [...new Set(listedIngredients)];
  let compatibility = null;
  if (uniqueIngredients.length >= 2) {
    const check = checkIngredientsCompatibility(uniqueIngredients.slice(0, 12), {
      userExclusions,
      isSensitive,
    });
    if (check.valid) compatibility = check;
  }

  return {
    ingredientsInspected: uniqueIngredients.length,
    exclusionAlerts,
    compatibilitySummary: compatibility?.overallSummary || 'Insufficient information',
    compatibilityWarnings: (compatibility?.pairResults || []).filter(
      (p) => p.classification === 'Potential irritation concern' || p.classification === 'Use with care'
    ),
    usageNotes,
    unverifiedSteps,
    notice:
      unverifiedSteps.length > 0
        ? 'Some steps lack verified catalog ingredient data—compatibility cannot be assumed safe for unlisted formulas.'
        : 'Compatibility checks reuse RadiantSkincare Task 05 educational rules and are not a medical assessment.',
  };
}

function buildScheduleForDate(routines = [], logs = [], dateKey, timeZone = 'UTC') {
  const weekday = getWeekdayForDateKey(dateKey) || getLocalDateParts(new Date(), timeZone).weekday;
  const logByKey = new Map();
  for (const log of logs) {
    if (log.dateKey === dateKey) {
      logByKey.set(`${String(log.routineId)}::${log.stepId}`, log);
    }
  }

  const activeRoutines = [];
  const pausedRoutines = [];
  let totalSteps = 0;
  let completedSteps = 0;
  let skippedSteps = 0;

  for (const r of routines) {
    if (r.status === 'archived') continue;
    const idStr = String(r._id || r.id || '');
    const days = Array.isArray(r.scheduledDays) && r.scheduledDays.length > 0 ? r.scheduledDays : WEEKDAY_NAMES;
    if (!days.includes(weekday)) continue;

    if (r.status === 'paused') {
      pausedRoutines.push({
        routineId: idStr,
        name: r.name,
        type: r.type,
        timeOfDay: r.timeOfDay,
        preferredTime: r.preferredTime,
        status: 'paused',
      });
      continue;
    }

    const mappedSteps = (r.steps || []).map((s) => {
      const log = logByKey.get(`${idStr}::${s.stepId}`);
      const state = log ? log.status : 'pending';
      totalSteps += 1;
      if (state === 'completed') completedSteps += 1;
      else if (state === 'skipped') skippedSteps += 1;
      return {
        ...s,
        status: state,
        reason: log?.reason || '',
        note: log?.note || '',
        completedAt: log?.completedAt || null,
      };
    });

    activeRoutines.push({
      routineId: idStr,
      name: r.name,
      type: r.type,
      timeOfDay: r.timeOfDay,
      preferredTime: r.preferredTime,
      estimatedMinutes: r.estimatedMinutes ?? null,
      status: 'active',
      steps: mappedSteps,
    });
  }

  const pendingSteps = Math.max(0, totalSteps - completedSteps - skippedSteps);
  const completionPct = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return {
    dateKey,
    weekday,
    timeZone,
    summary: {
      totalSteps,
      completedSteps,
      skippedSteps,
      pendingSteps,
      completionPct,
    },
    activeRoutines,
    pausedRoutines,
  };
}

function buildCalendarRange(routines = [], logs = [], startKey, endKey, timeZone = 'UTC') {
  const dateKeys = listDateKeysInRange(startKey, endKey, 42);
  return dateKeys.map((dateKey) => {
    const day = buildScheduleForDate(routines, logs, dateKey, timeZone);
    return {
      dateKey: day.dateKey,
      weekday: day.weekday,
      summary: day.summary,
      routineCount: day.activeRoutines.length,
      pausedCount: day.pausedRoutines.length,
      routines: day.activeRoutines.map((r) => ({
        routineId: r.routineId,
        name: r.name,
        type: r.type,
        timeOfDay: r.timeOfDay,
        preferredTime: r.preferredTime,
        stepCount: r.steps.length,
        completedCount: r.steps.filter((s) => s.status === 'completed').length,
        skippedCount: r.steps.filter((s) => s.status === 'skipped').length,
      })),
    };
  });
}

function validateRoutineType(type) {
  return ROUTINE_TYPES.includes(type);
}

/**
 * Deterministic, educational Routine Gap & Conflict Checker across a user's
 * active tracked routines. Reuses Task 05 ingredient analysis & compatibility
 * rules without fabricating safety scores or making clinical claims.
 */
async function buildRoutineAudit(routines = [], { userExclusions = [], isSensitive = false } = {}) {
  const activeRoutines = (Array.isArray(routines) ? routines : []).filter(
    (r) => r && r.status === 'active'
  );
  const allSteps = activeRoutines.flatMap((r) =>
    (Array.isArray(r.steps) ? r.steps : []).map((s) => ({
      ...s,
      routineName: r.name || 'Routine',
      routineType: r.type || 'custom',
      timeOfDay: r.timeOfDay || 'flexible',
    }))
  );

  const intelligence = allSteps.length > 0
    ? await checkRoutineIntelligence(allSteps, { userExclusions, isSensitive })
    : {
        ingredientsInspected: 0,
        exclusionAlerts: [],
        compatibilitySummary: 'No active routines yet',
        compatibilityWarnings: [],
        usageNotes: [],
        unverifiedSteps: [],
        notice: 'Create or activate a routine to inspect baseline steps, ingredient exclusions, and compatibility warnings.',
      };

  const skinRoutines = activeRoutines.filter((r) => /skin|morning|evening|am|pm/i.test(`${r.type} ${r.timeOfDay} ${r.name}`));
  const hairRoutines = activeRoutines.filter((r) => /hair|scalp|wash/i.test(`${r.type} ${r.name}`));

  const stepText = (step) => `${step.category || ''} ${step.title || ''}`.toLowerCase();
  const hasSkinMatch = (re) =>
    skinRoutines.some((r) => (r.steps || []).some((s) => re.test(stepText(s))));
  const hasHairMatch = (re) =>
    hairRoutines.some((r) => (r.steps || []).some((s) => re.test(stepText(s))));

  const skincareGaps = [];
  if (skinRoutines.length > 0) {
    if (!hasSkinMatch(/cleans|wash|balm|micellar/)) {
      skincareGaps.push({
        key: 'cleanser',
        label: 'Gentle cleanser',
        guidance: 'Consider adding a gentle cleanser to remove sunscreen, sweat, and everyday buildup.',
      });
    }
    if (!hasSkinMatch(/moistur|cream|lotion|barrier|hydrat/)) {
      skincareGaps.push({
        key: 'moisturizer',
        label: 'Moisturizer',
        guidance: 'A basic moisturizer helps support hydration comfort alongside any targeted steps.',
      });
    }
    if (!hasSkinMatch(/sunscreen|spf|uv/)) {
      skincareGaps.push({
        key: 'sunscreen',
        label: 'Morning broad-spectrum sunscreen',
        guidance: 'Daily daytime SPF is the standard final morning step—especially when using exfoliants or retinoids.',
      });
    }
  }

  const haircareGaps = [];
  if (hairRoutines.length > 0) {
    if (!hasHairMatch(/shampoo|cleans|scalp/)) {
      haircareGaps.push({
        key: 'scalp-cleanse',
        label: 'Scalp cleansing step',
        guidance: 'Include a scalp-focused cleanser on wash days to lift excess oil and product residue.',
      });
    }
    if (!hasHairMatch(/condition|mask|leave-in|detangl/)) {
      haircareGaps.push({
        key: 'conditioning',
        label: 'Conditioning step',
        guidance: 'Conditioning mid-lengths and ends supports softness and reduces mechanical breakage.',
      });
    }
  }

  const strongActiveSteps = allSteps.filter((s) =>
    /retinol|retinoid|retinal|aha|bha|glycolic|lactic|salicylic|exfoli|benzoyl|acid|peel/i.test(stepText(s))
  );

  // Detect duplicate categories within the same time slot and overlapping catalog ingredients
  const catalog = await getUnifiedCatalog();
  const byId = new Map(catalog.map((p) => [p.productId.toUpperCase(), p]));
  const ingUsageMap = new Map();
  const slotCategoryMap = new Map();
  for (const s of allSteps) {
    const slotKey = `${s.routineType}::${s.timeOfDay}::${String(s.category || 'General').trim().toLowerCase()}`;
    if (!slotCategoryMap.has(slotKey)) slotCategoryMap.set(slotKey, []);
    slotCategoryMap.get(slotKey).push(s.title);

    const product = s.productId ? byId.get(String(s.productId).toUpperCase()) : null;
    if (product && Array.isArray(product.keyIngredients)) {
      for (const ing of [...new Set(product.keyIngredients.map((i) => String(i || '').trim()).filter(Boolean))]) {
        const key = ing.toLowerCase();
        if (!ingUsageMap.has(key)) ingUsageMap.set(key, { ingredient: ing, steps: [] });
        ingUsageMap.get(key).steps.push({ title: s.title, routineName: s.routineName, timeOfDay: s.timeOfDay });
      }
    }
  }

  const duplicateIngredients = [...ingUsageMap.values()]
    .filter((entry) => entry.steps.length >= 2)
    .map((entry) => ({
      ingredient: entry.ingredient,
      count: entry.steps.length,
      steps: entry.steps,
      note: 'Appears in multiple active catalog steps. Overlapping actives or humectants can be intentional, though repeating strong actives may increase irritation risk for some people.',
    }))
    .slice(0, 12);

  const duplicateCategories = [...slotCategoryMap.entries()]
    .filter(([, titles]) => titles.length >= 2)
    .map(([key, titles]) => {
      const [routineType, timeOfDay, category] = key.split('::');
      return {
        routineType,
        timeOfDay,
        category,
        count: titles.length,
        steps: titles,
        note: 'Multiple steps share the same category and time slot—confirm whether both are intentionally part of your routine.',
      };
    })
    .slice(0, 10);

  const layeringNotes = [];
  if (strongActiveSteps.length >= 2) {
    layeringNotes.push(
      `You have ${strongActiveSteps.length} active-style steps across active routines (${strongActiveSteps.map((s) => s.title).slice(0, 4).join(', ')}). Evidence varies by skin tolerance; consider spacing stronger actives onto alternate nights and introducing changes one at a time.`
    );
  }
  if (duplicateIngredients.length > 0) {
    layeringNotes.push(
      `${duplicateIngredients.length} key ingredient(s) appear in more than one active routine step. Review whether layering them matches your tolerance and goals.`
    );
  }
  if (activeRoutines.length > 0 && skincareGaps.length === 0 && haircareGaps.length === 0 && intelligence.compatibilityWarnings.length === 0) {
    layeringNotes.push('Your active routines cover core baseline steps with no flagged compatibility warnings from listed catalog ingredients.');
  }

  const compatibilityWarnings = (intelligence.compatibilityWarnings || []).map((w) => ({
    ...w,
    evidenceContext: w.evidenceLevel || 'cosmetic_formulation_guidance',
    limitations:
      'Compatibility guidance reflects general cosmetic formulation considerations, not a universal safety ban. Individual tolerance depends on concentration, formulation pH, frequency, and skin/scalp sensitivity.',
  }));

  return {
    activeRoutineCount: activeRoutines.length,
    totalSteps: allSteps.length,
    skincareGaps,
    haircareGaps,
    duplicateIngredients,
    duplicateCategories,
    strongActiveSteps: strongActiveSteps.map((s) => ({
      stepId: s.stepId,
      title: s.title,
      routineName: s.routineName,
      timeOfDay: s.timeOfDay,
    })),
    layeringNotes,
    ...intelligence,
    compatibilityWarnings,
  };
}

/**
 * Computes real 7-day & 30-day adherence metrics directly from TrackedRoutine
 * scheduled days and RoutineLog records. Never invents missed days as completed.
 */
function buildAdherenceSummary(routines = [], logs = [], timeZone = 'UTC', now = new Date()) {
  const todayKey = getLocalDateParts(now, timeZone).dateKey;
  const computeWindow = (days) => {
    const startKey = (() => {
      const [y, m, d] = todayKey.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      dt.setUTCDate(dt.getUTCDate() - (days - 1));
      return dt.toISOString().slice(0, 10);
    })();
    const range = buildCalendarRange(routines, logs, startKey, todayKey, timeZone);
    let scheduledSteps = 0;
    let completedSteps = 0;
    let skippedSteps = 0;
    let activeDays = 0;
    for (const day of range) {
      scheduledSteps += day.summary.totalSteps;
      completedSteps += day.summary.completedSteps;
      skippedSteps += day.summary.skippedSteps;
      if (day.summary.completedSteps > 0) activeDays += 1;
    }
    const adherencePct = scheduledSteps > 0 ? Math.round((completedSteps / scheduledSteps) * 100) : null;
    return {
      days,
      startKey,
      endKey: todayKey,
      scheduledSteps,
      completedSteps,
      skippedSteps,
      activeDays,
      adherencePct,
    };
  };

  // Gentle consecutive-day streak ending today or yesterday
  const lookbackStart = (() => {
    const [y, m, d] = todayKey.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    dt.setUTCDate(dt.getUTCDate() - 29);
    return dt.toISOString().slice(0, 10);
  })();
  const completedDates = new Set(
    logs.filter((l) => l.status === 'completed' && l.dateKey >= lookbackStart && l.dateKey <= todayKey).map((l) => l.dateKey)
  );
  let streakDays = 0;
  const [y, m, d] = todayKey.split('-').map(Number);
  const cursor = new Date(Date.UTC(y, m - 1, d));
  if (!completedDates.has(todayKey)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  while (streakDays < 30) {
    const key = cursor.toISOString().slice(0, 10);
    if (!completedDates.has(key)) break;
    streakDays += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return {
    timeZone,
    todayKey,
    streakDays,
    last7Days: computeWindow(7),
    last30Days: computeWindow(30),
  };
}

module.exports = {
  makeRoutineStepId,
  sanitizeSteps,
  sanitizeScheduledDays,
  validateRoutineType,
  buildRoutineDraftFromSkincareContract,
  buildRoutineDraftFromHaircareContract,
  isRoutineSourceOutdated,
  checkRoutineIntelligence,
  buildRoutineAudit,
  buildAdherenceSummary,
  buildScheduleForDate,
  buildCalendarRange,
};
