/**
 * Reproducible, event-backed achievement milestone rules.
 * Strictly zero fake awards, no leaderboards, and no competitive scores.
 */
const ACHIEVEMENT_DEFINITIONS = [
  {
    achievementId: 'first-skincare-journal',
    title: 'First Skincare Reflection',
    description: 'Record your first skincare-focused beauty journal entry.',
    category: 'journal',
    icon: 'clipboard',
    criteriaText: 'Create at least 1 skincare journal entry.',
    check: (ctx) => {
      const hit = ctx.journalEntries.some(
        (e) => e.entryType === 'daily_skincare' || e.entryType === 'skin_observation'
      );
      return hit ? 'Unlocked from your saved skincare journal entry.' : null;
    },
  },
  {
    achievementId: 'first-haircare-journal',
    title: 'First Haircare Reflection',
    description: 'Record your first haircare-focused beauty journal entry.',
    category: 'journal',
    icon: 'leaf',
    criteriaText: 'Create at least 1 haircare journal entry.',
    check: (ctx) => {
      const hit = ctx.journalEntries.some(
        (e) => e.entryType === 'daily_haircare' || e.entryType === 'hair_observation'
      );
      return hit ? 'Unlocked from your saved haircare journal entry.' : null;
    },
  },
  {
    achievementId: 'first-tracked-routine',
    title: 'Routine Builder',
    description: 'Create or activate your first personal tracked routine.',
    category: 'routines',
    icon: 'calendar',
    criteriaText: 'Save at least 1 tracked routine in My Routine.',
    check: (ctx) =>
      ctx.routines.length >= 1 ? `Unlocked with ${ctx.routines.length} tracked routine(s).` : null,
  },
  {
    achievementId: 'first-week-activity',
    title: 'Steady Start (7 Active Days)',
    description: 'Log completed routine steps across 7 distinct dates.',
    category: 'routines',
    icon: 'checkCircle',
    criteriaText: 'Log completed routine step(s) on 7 different dates.',
    check: (ctx) => {
      const days = new Set(ctx.routineLogs.filter((l) => l.status === 'completed').map((l) => l.dateKey));
      return days.size >= 7 ? `Unlocked across ${days.size} active dates.` : null;
    },
  },
  {
    achievementId: 'first-saved-guide',
    title: 'Curious Learner',
    description: 'Bookmark your first daily tip, guide, or ingredient spotlight.',
    category: 'learning',
    icon: 'bulb',
    criteriaText: 'Save at least 1 item from Discover.',
    check: (ctx) =>
      ctx.savedContent.length >= 1 ? 'Unlocked from your saved educational content.' : null,
  },
  {
    achievementId: 'first-patch-test',
    title: 'Patch-Test Aware',
    description: 'Log a patch-test record before introducing a product.',
    category: 'safety',
    icon: 'shield',
    criteriaText: 'Create at least 1 patch-test record in My Routine.',
    check: (ctx) =>
      ctx.patchTests.length >= 1 ? 'Unlocked from your patch-test record.' : null,
  },
  {
    achievementId: 'checkin-consistency',
    title: 'Check-in Habit',
    description: 'Record 5 daily skincare or haircare check-ins.',
    category: 'reflection',
    icon: 'heart',
    criteriaText: 'Save at least 5 daily check-ins.',
    check: (ctx) =>
      ctx.checkIns.length >= 5 ? `Unlocked after ${ctx.checkIns.length} check-ins.` : null,
  },
  {
    achievementId: 'first-completed-challenge',
    title: 'Challenge Completed',
    description: 'Finish an optional skincare or haircare habit challenge.',
    category: 'challenges',
    icon: 'sparkle',
    criteriaText: 'Complete at least 1 optional challenge.',
    check: (ctx) => {
      const done = ctx.participations.find((p) => p.status === 'completed');
      return done ? `Unlocked by completing challenge ${done.challengeId}.` : null;
    },
  },
];

function evaluateAchievementDefinitions(ctx) {
  const safeCtx = {
    journalEntries: ctx.journalEntries || [],
    routines: ctx.routines || [],
    routineLogs: ctx.routineLogs || [],
    savedContent: ctx.savedContent || [],
    patchTests: ctx.patchTests || [],
    checkIns: ctx.checkIns || [],
    participations: ctx.participations || [],
  };
  const unlocked = [];
  for (const def of ACHIEVEMENT_DEFINITIONS) {
    const evidence = def.check(safeCtx);
    if (evidence) {
      unlocked.push({
        achievementId: def.achievementId,
        title: def.title,
        category: def.category,
        evidenceSummary: evidence,
      });
    }
  }
  return unlocked;
}

module.exports = {
  ACHIEVEMENT_DEFINITIONS,
  evaluateAchievementDefinitions,
};
