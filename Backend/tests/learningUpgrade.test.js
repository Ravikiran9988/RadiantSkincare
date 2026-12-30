const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getDateKeyInTimezone,
  computeStreakAndWeeklyActivity,
  isValidTimezone,
} = require('../services/learning/activityService');
const {
  evaluateSingleBadgeRule,
  evaluateBadgeDefinitions,
} = require('../services/learning/badgeService');
const { buildPersonalizedRecommendations } = require('../services/learning/personalizationService');
const { LEARNING_BADGE_DEFINITIONS } = require('../data/learning/badges');

test('activityService computes timezone date keys, streaks, daily goals, and 7-day weekly summary', () => {
  assert.equal(isValidTimezone('Asia/Kolkata'), true);
  assert.equal(isValidTimezone('Not/A_Zone'), false);
  assert.equal(getDateKeyInTimezone(new Date('2026-12-30T23:30:00Z'), 'Asia/Kolkata'), '2026-12-31');

  const now = new Date('2026-12-31T10:00:00Z');
  const events = [
    { eventType: 'lesson_completed', dateKey: '2026-12-29', durationMinutes: 6 },
    { eventType: 'lesson_completed', dateKey: '2026-12-30', durationMinutes: 7 },
    { eventType: 'lesson_completed', dateKey: '2026-12-30', durationMinutes: 8 },
    { eventType: 'flashcard_reviewed', dateKey: '2026-12-31', durationMinutes: 2 },
    { eventType: 'lesson_viewed', dateKey: '2026-12-20', durationMinutes: 0 }, // passive, ignored
  ];

  const stats = computeStreakAndWeeklyActivity(events, {
    timeZone: 'UTC',
    dailyGoalLessons: 2,
    dailyGoalMinutes: 15,
    now,
  });

  assert.equal(stats.streak.currentStreakDays, 3);
  assert.equal(stats.streak.longestStreakDays, 3);
  assert.equal(stats.streak.totalActiveDays, 3);
  assert.equal(stats.dailyGoal.daysGoalAchievedCount, 1);
  assert.equal(stats.dailyGoal.achievedToday, false);
  assert.equal(stats.weeklySummary.length, 7);
  assert.equal(stats.weeklyTotals.lessons, 3);
  assert.equal(stats.weeklyTotals.flashcards, 1);
});

test('badgeService evaluates every milestone rule cleanly with progress percentages and zero duplicate/certificate claims', () => {
  const metrics = {
    lessonsCompleted: 6,
    coursesCompleted: 1,
    academiesExploredCount: 3,
    academyLessonCounts: { skincare: 5, haircare: 1, ingredients: 2 },
    academyCompletedCounts: { skincare: 1 },
    quizzesAtOrAbove80: 2,
    flashcardReviewsCount: 10,
    currentStreakDays: 3,
    longestStreakDays: 3,
    daysGoalAchievedCount: 1,
    advancedCoursesCompleted: 0,
    notesCount: 1,
  };

  const result = evaluateBadgeDefinitions(LEARNING_BADGE_DEFINITIONS, metrics, new Map());
  assert.equal(result.badges.length, 14);
  const byCode = new Map(result.badges.map((b) => [b.badgeCode, b]));
  assert.equal(byCode.get('first-lesson').eligible, true);
  assert.equal(byCode.get('first-course').eligible, true);
  assert.equal(byCode.get('learning-explorer').eligible, true);
  assert.equal(byCode.get('skincare-starter').eligible, true);
  assert.equal(byCode.get('revision-champion').eligible, true);
  assert.equal(byCode.get('consistency-streak-3').eligible, true);
  assert.equal(byCode.get('consistency-streak-7').eligible, false);
  assert.equal(byCode.get('consistency-streak-7').progressPct, 43);
  assert.equal(byCode.get('daily-goal-achieved').eligible, true);
  assert.equal(byCode.get('advanced-learner').eligible, false);

  const customRule = evaluateSingleBadgeRule(
    { ruleType: 'high_score_quizzes', threshold: 5, ruleMeta: { minScorePct: 80 } },
    metrics
  );
  assert.equal(customRule.currentValue, 2);
  assert.equal(customRule.progressPct, 40);
});

test('personalizationService builds explainable recommendations, roadmap prerequisites, and weak-topic revision lessons', () => {
  const courses = [
    {
      id: 'c1',
      courseCode: 'hair-basics',
      title: 'Hair Basics',
      academy: 'haircare',
      difficulty: 'beginner',
      estimatedMinutes: 25,
      topicTags: ['haircare', 'porosity'],
      status: 'published',
    },
    {
      id: 'c2',
      courseCode: 'ing-hydration',
      title: 'Hydration Science',
      academy: 'ingredients',
      difficulty: 'intermediate',
      estimatedMinutes: 30,
      topicTags: ['hydration', 'humectants'],
      status: 'published',
    },
  ];
  const paths = [
    {
      pathCode: 'p1',
      title: 'Hair Path',
      difficulty: 'beginner',
      domainTags: ['haircare'],
      prerequisites: [],
      courses: [courses[0]],
    },
  ];
  const lessons = [
    { id: 'l1', courseId: 'c1', lessonCode: 'hair-l1', title: 'Hair L1' },
    { id: 'l2', courseId: 'c2', lessonCode: 'ing-l2', title: 'Hydration Lesson' },
  ];

  const recs = buildPersonalizedRecommendations({
    profile: { interests: ['ingredients'], knowledgeLevel: 'intermediate' },
    hairProfile: { porosity: 'high', hairType: 'curly' },
    courses,
    paths,
    lessons,
    coursesInProgress: [],
    completedCourses: [],
    weakTopics: [{ topic: 'hydration', correct: 0, total: 2, pct: 0, recommendedLessonCodes: ['ing-l2'] }],
    flashcardNeedsRevision: [],
    bookmarks: [],
  });

  assert.equal(recs.recommendedCourses[0].courseCode, 'ing-hydration');
  assert.ok(recs.recommendedCourses[0].reasons.some((r) => /hydration/i.test(r)));
  assert.equal(recs.nextBestLesson.lessonCode, 'ing-l2');
  assert.equal(recs.nextBestLesson.source, 'revision_gap');
});
