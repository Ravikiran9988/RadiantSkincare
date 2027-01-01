const { addDaysToDateKey, getLocalDateParts } = require('../routineManagement/timezoneUtils');

/**
 * Generates descriptive, evidence-backed progress insights from actual saved
 * records across Tasks 02–06 + Task 07A. Never invents scores, treats missing
 * observations as zero, or makes causal/medical claims.
 */
function buildProgressInsights({
  routines = [],
  routineLogs = [],
  assessments = [],
  journalEntries = [],
  checkIns = [],
  goals = [],
  productExperiences = [],
  timeZone = 'UTC',
  days = 30,
  now = new Date(),
}) {
  const safeDays = Math.min(90, Math.max(7, Number(days) || 30));
  const todayKey = getLocalDateParts(now, timeZone).dateKey;
  const startKey = addDaysToDateKey(todayKey, -(safeDays - 1));
  const last7Start = addDaysToDateKey(todayKey, -6);

  const logsInRange = routineLogs.filter((l) => l.dateKey >= startKey && l.dateKey <= todayKey);
  const logs7 = logsInRange.filter((l) => l.dateKey >= last7Start);
  const entriesInRange = journalEntries.filter((e) => e.entryDate >= startKey && e.entryDate <= todayKey);
  const checkInsInRange = checkIns.filter((c) => c.dateKey >= startKey && c.dateKey <= todayKey);

  const routineTypeMap = new Map(routines.map((r) => [String(r._id || r.id), r]));

  // Routine completion by time slot (AM vs PM) and domain (skincare vs haircare)
  let amCompleted = 0;
  let pmCompleted = 0;
  let skincareCompleted = 0;
  let haircareCompleted = 0;
  const dailyTrendMap = new Map();

  for (const log of logsInRange) {
    const r = routineTypeMap.get(String(log.routineId));
    const slot = dailyTrendMap.get(log.dateKey) || { dateKey: log.dateKey, completed: 0, skipped: 0 };
    if (log.status === 'completed') {
      slot.completed += 1;
      if (r?.timeOfDay === 'AM') amCompleted += 1;
      if (r?.timeOfDay === 'PM') pmCompleted += 1;
      if (r?.type === 'skincare') skincareCompleted += 1;
      if (r?.type === 'haircare') haircareCompleted += 1;
    } else if (log.status === 'skipped') {
      slot.skipped += 1;
    }
    dailyTrendMap.set(log.dateKey, slot);
  }

  // Distinct active days per routine slot in last 7 days
  const amDays7 = new Set(
    logs7.filter((l) => l.status === 'completed' && routineTypeMap.get(String(l.routineId))?.timeOfDay === 'AM').map((l) => l.dateKey)
  ).size;
  const pmDays7 = new Set(
    logs7.filter((l) => l.status === 'completed' && routineTypeMap.get(String(l.routineId))?.timeOfDay === 'PM').map((l) => l.dateKey)
  ).size;

  // Journal breakdown
  const skincareEntries = entriesInRange.filter(
    (e) => e.entryType === 'daily_skincare' || e.entryType === 'skin_observation'
  ).length;
  const haircareEntries = entriesInRange.filter(
    (e) => e.entryType === 'daily_haircare' || e.entryType === 'hair_observation'
  ).length;

  // Check-in observation frequency (subjective only, never numeric scores!)
  const skinCheckIns = checkInsInRange.filter((c) => c.type === 'skincare');
  const hairCheckIns = checkInsInRange.filter((c) => c.type === 'haircare');

  const countHighOrMod = (list, field) =>
    list.filter((c) => c[field] === 'moderate' || c[field] === 'high').length;

  const summaries = [];
  if (amDays7 > 0) {
    summaries.push({
      category: 'habits',
      text: `You logged completed morning routine step(s) on ${amDays7} of the last 7 days (${last7Start} to ${todayKey}).`,
      source: 'TrackedRoutine + RoutineLog records',
    });
  }
  if (pmDays7 > 0) {
    summaries.push({
      category: 'habits',
      text: `You logged completed evening routine step(s) on ${pmDays7} of the last 7 days (${last7Start} to ${todayKey}).`,
      source: 'TrackedRoutine + RoutineLog records',
    });
  }
  if (entriesInRange.length > 0) {
    summaries.push({
      category: 'journal',
      text: `You recorded ${entriesInRange.length} beauty journal entry/entries (${skincareEntries} skincare-focused, ${haircareEntries} haircare-focused) between ${startKey} and ${todayKey}.`,
      source: 'BeautyJournalEntry records',
    });
  }
  if (skinCheckIns.length >= 2) {
    const dryMentions = countHighOrMod(skinCheckIns, 'dryness');
    summaries.push({
      category: 'skincare',
      text: `Across ${skinCheckIns.length} self-reported skincare check-in(s), dryness was noted as moderate/high ${dryMentions} time(s).`,
      source: 'DailyCheckIn (subjective user observations)',
    });
  }
  if (hairCheckIns.length >= 2) {
    const frizzMentions = countHighOrMod(hairCheckIns, 'frizz');
    summaries.push({
      category: 'haircare',
      text: `Across ${hairCheckIns.length} self-reported haircare check-in(s), frizz was noted as moderate/high ${frizzMentions} time(s).`,
      source: 'DailyCheckIn (subjective user observations)',
    });
  }
  if (productExperiences.length > 0) {
    const latestIntro = productExperiences
      .filter((p) => p.startedDate && p.startedDate >= startKey)
      .sort((a, b) => String(b.startedDate).localeCompare(String(a.startedDate)))[0];
    if (latestIntro) {
      summaries.push({
        category: 'products',
        text: `You recorded starting "${latestIntro.productName}" on ${latestIntro.startedDate}.`,
        source: 'ProductExperience records',
      });
    }
  }

  const insufficientData = summaries.length === 0;

  // Assessment timeline (keeps AI/manual results strictly distinct from subjective check-ins)
  const assessmentTimeline = assessments
    .slice(0, 20)
    .map((a) => ({
      id: String(a._id || a.id || ''),
      method: a.method || 'unknown',
      status: a.status || 'unknown',
      certainty: a.certainty || 'unknown',
      skinType: a.result?.skinType?.value || null,
      date: a.createdAt || null,
    }));

  const goalStats = {
    total: goals.length,
    active: goals.filter((g) => g.status === 'active').length,
    paused: goals.filter((g) => g.status === 'paused').length,
    completed: goals.filter((g) => g.status === 'completed').length,
    archived: goals.filter((g) => g.status === 'archived').length,
  };

  const prev7Start = addDaysToDateKey(todayKey, -13);
  const prev7End = addDaysToDateKey(todayKey, -7);
  const logsPrev7 = routineLogs.filter((l) => l.dateKey >= prev7Start && l.dateKey <= prev7End);
  const completedLast7 = logs7.filter((l) => l.status === 'completed').length;
  const skippedLast7 = logs7.filter((l) => l.status === 'skipped').length;
  const completedPrev7 = logsPrev7.filter((l) => l.status === 'completed').length;
  const activeDaysLast7 = new Set(logs7.filter((l) => l.status === 'completed').map((l) => l.dateKey)).size;
  const entriesLast7 = journalEntries.filter((e) => e.entryDate >= last7Start && e.entryDate <= todayKey);
  const checkInsLast7 = checkIns.filter((c) => c.dateKey >= last7Start && c.dateKey <= todayKey);
  const introducedLast7 = productExperiences
    .filter((p) => p.startedDate && p.startedDate >= last7Start && p.startedDate <= todayKey)
    .map((p) => ({
      id: String(p._id || p.id || ''),
      productName: p.productName || 'Product',
      startedDate: p.startedDate,
      domain: p.domain || 'skincare',
      status: p.status || 'active',
      reactionNotes: p.reactionNotes || p.notes || '',
    }));
  const assessmentsLast7 = assessments
    .filter((a) => {
      const iso = a.createdAt ? new Date(a.createdAt).toISOString().slice(0, 10) : '';
      return iso >= last7Start && iso <= todayKey;
    })
    .map((a) => ({
      id: String(a._id || a.id || ''),
      method: a.method || 'unknown',
      skinType: a.result?.skinType?.value || null,
      date: a.createdAt || null,
    }));

  const weeklyReport = {
    period: { startKey: last7Start, endKey: todayKey, previousStartKey: prev7Start, previousEndKey: prev7End },
    routineAdherence: {
      completedSteps: completedLast7,
      skippedSteps: skippedLast7,
      activeDays: activeDaysLast7,
      previousWeekCompletedSteps: completedPrev7,
      stepDelta: completedLast7 - completedPrev7,
      amDays: amDays7,
      pmDays: pmDays7,
    },
    journalEntriesCount: entriesLast7.length,
    checkInsCount: checkInsLast7.length,
    introducedProducts: introducedLast7,
    assessmentsRecorded: assessmentsLast7,
    observations: [
      ...(completedLast7 > 0 ? [`Completed ${completedLast7} tracked routine step(s) across ${activeDaysLast7} day(s).`] : []),
      ...(entriesLast7.length > 0 ? [`Saved ${entriesLast7.length} beauty journal entry/entries.`] : []),
      ...(introducedLast7.length > 0 ? [`Recorded ${introducedLast7.length} newly introduced product(s): ${introducedLast7.map((p) => p.productName).join(', ')}.`] : []),
      ...(assessmentsLast7.length > 0 ? [`Logged ${assessmentsLast7.length} skin assessment(s).`] : []),
    ],
    notice:
      'Weekly report summarizes recorded user activity and self-reported observations only. It does not conclude that any product caused skin or hair changes.',
  };

  return {
    range: { days: safeDays, startKey, endKey: todayKey, timeZone },
    weeklyReport,
    insufficientData,
    insufficientDataMessage: insufficientData
      ? 'More entries are needed to generate progress summaries. Record a routine step, check-in, or journal note to get started.'
      : null,
    summaries,
    skincare: {
      routineStepsCompleted: skincareCompleted,
      journalEntriesCount: skincareEntries,
      checkInsCount: skinCheckIns.length,
      assessmentTimeline,
      checkInCounts: {
        hydrationModHigh: countHighOrMod(skinCheckIns, 'hydration'),
        drynessModHigh: countHighOrMod(skinCheckIns, 'dryness'),
        oilinessModHigh: countHighOrMod(skinCheckIns, 'oiliness'),
        sensitivityModHigh: countHighOrMod(skinCheckIns, 'sensitivity'),
      },
    },
    haircare: {
      routineStepsCompleted: haircareCompleted,
      journalEntriesCount: haircareEntries,
      checkInsCount: hairCheckIns.length,
      checkInCounts: {
        frizzModHigh: countHighOrMod(hairCheckIns, 'frizz'),
        manageabilityModHigh: countHighOrMod(hairCheckIns, 'manageability'),
        scalpComfortModHigh: countHighOrMod(hairCheckIns, 'scalpComfort'),
      },
    },
    habits: {
      amStepsCompleted: amCompleted,
      pmStepsCompleted: pmCompleted,
      amDaysLast7: amDays7,
      pmDaysLast7: pmDays7,
      totalJournalEntries: entriesInRange.length,
      totalCheckIns: checkInsInRange.length,
      goals: goalStats,
    },
    dailyActivity: Array.from(dailyTrendMap.values()).sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    productExperiencesCount: productExperiences.length,
    boundariesNotice:
      'All summaries reflect recorded user activity and subjective observations only. Routine completion counts do not measure skincare or haircare effectiveness, and no causal or medical conclusions are drawn.',
    photoJournalStatus: {
      available: false,
      note: 'Optional private photo journaling is deferred until secure private object storage is configured. Text-based journaling is fully available.',
    },
  };
}

module.exports = {
  buildProgressInsights,
};
