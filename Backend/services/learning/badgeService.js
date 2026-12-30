/**
 * Achievement badge evaluation & idempotent PostgreSQL awarding service.
 * Badges represent personal learning activity and milestones — strictly NOT
 * certificates, professional qualifications, or medical credentials.
 */

const { and, asc, desc, eq, isNull } = require('drizzle-orm');
const { getDb } = require('../../db/pool');
const { learningBadgeDefinitions, userLearningBadges } = require('../../db/schema');
const { LEARNING_BADGE_DEFINITIONS } = require('../../data/learning/badges');

function evaluateSingleBadgeRule(def, metrics) {
  const threshold = Math.max(1, Number(def.threshold) || 1);
  const meta = def.ruleMeta && typeof def.ruleMeta === 'object' ? def.ruleMeta : {};

  let current = 0;
  let unit = 'items';
  let eligible = false;
  let evidenceText = '';

  switch (def.ruleType) {
    case 'lessons_completed':
      current = Number(metrics.lessonsCompleted) || 0;
      unit = threshold === 1 ? 'lesson' : 'lessons';
      eligible = current >= threshold;
      evidenceText = `${current} published lesson(s) completed.`;
      break;
    case 'courses_completed':
      current = Number(metrics.coursesCompleted) || 0;
      unit = threshold === 1 ? 'course' : 'courses';
      eligible = current >= threshold;
      evidenceText = `${current} full course(s) completed.`;
      break;
    case 'academies_explored':
      current = Number(metrics.academiesExploredCount) || 0;
      unit = 'academies';
      eligible = current >= threshold;
      evidenceText = `Completed lessons across ${current} academies.`;
      break;
    case 'academy_progress': {
      const academy = String(meta.academy || '').toLowerCase();
      const lessonsInAcad = Number(metrics.academyLessonCounts?.[academy]) || 0;
      const coursesInAcad = Number(metrics.academyCompletedCounts?.[academy]) || 0;
      const altCourses = Number(meta.altCoursesThreshold) || 1;
      current = coursesInAcad >= altCourses ? threshold : lessonsInAcad;
      unit = 'lessons';
      eligible = lessonsInAcad >= threshold || coursesInAcad >= altCourses;
      evidenceText = `${lessonsInAcad} lesson(s) and ${coursesInAcad} course(s) completed in ${academy}.`;
      break;
    }
    case 'high_score_quizzes': {
      const minScore = Number(meta.minScorePct) || 80;
      current = Number(metrics.quizzesAtOrAbove80) || 0;
      if (minScore !== 80 && metrics.bestScoresByQuiz instanceof Map) {
        current = Array.from(metrics.bestScoresByQuiz.values()).filter((s) => s >= minScore).length;
      }
      unit = `quizzes ≥${minScore}%`;
      eligible = current >= threshold;
      evidenceText = `${current} distinct quiz(zes) passed at ≥${minScore}%.`;
      break;
    }
    case 'flashcard_reviews':
      current = Number(metrics.flashcardReviewsCount) || 0;
      unit = 'reviews';
      eligible = current >= threshold;
      evidenceText = `${current} flashcard review(s) recorded.`;
      break;
    case 'streak_days':
      current = Math.max(
        Number(metrics.currentStreakDays) || 0,
        Number(metrics.longestStreakDays) || 0
      );
      unit = 'day streak';
      eligible = current >= threshold;
      evidenceText = `Reached a ${current}-day learning streak.`;
      break;
    case 'daily_goal_hits':
      current = Number(metrics.daysGoalAchievedCount) || 0;
      unit = threshold === 1 ? 'day' : 'days';
      eligible = current >= threshold;
      evidenceText = `Achieved daily learning goal on ${current} day(s).`;
      break;
    case 'single_academy_courses': {
      const counts = Object.values(metrics.academyCompletedCounts || {});
      current = counts.length > 0 ? Math.max(...counts) : 0;
      unit = 'courses in 1 academy';
      eligible = current >= threshold;
      evidenceText = `Completed ${current} course(s) in a single academy.`;
      break;
    }
    case 'advanced_courses':
      current = Number(metrics.advancedCoursesCompleted) || 0;
      unit = 'advanced courses';
      eligible = current >= threshold;
      evidenceText = `Completed ${current} advanced-difficulty course(s).`;
      break;
    case 'notes_saved':
      current = Number(metrics.notesCount) || 0;
      unit = 'notes';
      eligible = current >= threshold;
      evidenceText = `Saved ${current} personal study note(s).`;
      break;
    default:
      current = 0;
      unit = 'steps';
      eligible = false;
      evidenceText = '';
  }

  const clampedCurrent = Math.min(threshold, Math.max(0, current));
  const progressPct = Math.min(100, Math.round((clampedCurrent / threshold) * 100));

  return {
    currentValue: clampedCurrent,
    targetValue: threshold,
    progressPct,
    progressText: `${clampedCurrent} / ${threshold} ${unit}`,
    eligible,
    evidenceText,
  };
}

function evaluateBadgeDefinitions(definitions = [], metrics = {}, existingEarnedMap = new Map()) {
  const activeDefs = (definitions.length > 0 ? definitions : LEARNING_BADGE_DEFINITIONS).filter(
    (d) => (d.status || 'active') === 'active'
  );

  const allBadges = activeDefs.map((def) => {
    const prog = evaluateSingleBadgeRule(def, metrics);
    const earnedRow = existingEarnedMap.get(def.badgeCode) || null;
    const earned = Boolean(earnedRow);
    return {
      badgeCode: def.badgeCode,
      title: def.title,
      description: def.description,
      criteriaText: def.criteriaText,
      category: def.category,
      iconName: def.iconName || 'award',
      accentTone: def.accentTone || 'purple',
      ruleType: def.ruleType,
      threshold: def.threshold,
      earned,
      eligible: prog.eligible,
      awardedAt: earnedRow?.awardedAt || null,
      seenAt: earnedRow?.seenAt || null,
      isNew: Boolean(earnedRow && !earnedRow.seenAt),
      evidence: earnedRow?.evidence || (prog.eligible ? { summary: prog.evidenceText } : null),
      currentValue: earned ? def.threshold : prog.currentValue,
      targetValue: prog.targetValue,
      progressPct: earned ? 100 : prog.progressPct,
      progressText: earned ? 'Earned' : prog.progressText,
      disclaimer: 'Learning activity milestone only — not a professional qualification or certificate.',
    };
  });

  const earnedBadges = allBadges
    .filter((b) => b.earned)
    .sort((a, b) => new Date(b.awardedAt || 0) - new Date(a.awardedAt || 0));
  const upcomingBadges = allBadges
    .filter((b) => !b.earned)
    .sort((a, b) => b.progressPct - a.progressPct || a.targetValue - b.targetValue);

  return {
    badges: allBadges,
    earnedBadges,
    upcomingBadges,
    unseenCount: earnedBadges.filter((b) => b.isNew).length,
  };
}

/**
 * Evaluates active DB badge definitions against verified user metrics and awards
 * newly qualified badges idempotently using UNIQUE(user_id, badge_code) ON CONFLICT DO NOTHING.
 */
async function syncUserLearningBadges(userId, metrics) {
  const db = getDb();
  const [defsRaw, existingRows] = await Promise.all([
    db
      .select()
      .from(learningBadgeDefinitions)
      .where(eq(learningBadgeDefinitions.status, 'active'))
      .orderBy(asc(learningBadgeDefinitions.sortOrder)),
    db
      .select()
      .from(userLearningBadges)
      .where(eq(userLearningBadges.userId, userId))
      .orderBy(desc(userLearningBadges.awardedAt)),
  ]);

  const definitions = defsRaw.length > 0 ? defsRaw : LEARNING_BADGE_DEFINITIONS;
  const existingMap = new Map(existingRows.map((r) => [r.badgeCode, r]));
  const newlyAwardedBadges = [];

  for (const def of definitions) {
    if (existingMap.has(def.badgeCode)) continue;
    const check = evaluateSingleBadgeRule(def, metrics);
    if (!check.eligible) continue;

    const inserted = await db
      .insert(userLearningBadges)
      .values({
        userId,
        badgeCode: def.badgeCode,
        evidence: {
          summary: check.evidenceText,
          ruleType: def.ruleType,
          threshold: def.threshold,
        },
      })
      .onConflictDoNothing({
        target: [userLearningBadges.userId, userLearningBadges.badgeCode],
      })
      .returning();

    if (inserted[0]) {
      existingMap.set(def.badgeCode, inserted[0]);
      newlyAwardedBadges.push({
        badgeCode: def.badgeCode,
        title: def.title,
        description: def.description,
        iconName: def.iconName || 'award',
        accentTone: def.accentTone || 'purple',
        awardedAt: inserted[0].awardedAt,
      });
    }
  }

  const evaluated = evaluateBadgeDefinitions(definitions, metrics, existingMap);
  return {
    ...evaluated,
    newlyAwardedBadges,
  };
}

async function markUserBadgesSeen(userId, badgeCodes = null) {
  const db = getDb();
  const now = new Date();
  if (Array.isArray(badgeCodes) && badgeCodes.length > 0) {
    for (const code of badgeCodes.slice(0, 50)) {
      await db
        .update(userLearningBadges)
        .set({ seenAt: now })
        .where(
          and(
            eq(userLearningBadges.userId, userId),
            eq(userLearningBadges.badgeCode, String(code).slice(0, 80)),
            isNull(userLearningBadges.seenAt)
          )
        );
    }
  } else {
    await db
      .update(userLearningBadges)
      .set({ seenAt: now })
      .where(and(eq(userLearningBadges.userId, userId), isNull(userLearningBadges.seenAt)));
  }
  return { markedAt: now };
}

module.exports = {
  evaluateSingleBadgeRule,
  evaluateBadgeDefinitions,
  syncUserLearningBadges,
  markUserBadgesSeen,
};
