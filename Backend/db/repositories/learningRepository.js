const crypto = require('crypto');
const { eq, and, asc, desc, inArray, sql } = require('drizzle-orm');
const { getDb } = require('../pool');
const {
  learningAcademies,
  learningPaths,
  learningCourses,
  learningChapters,
  learningLessons,
  learningQuizzes,
  learningQuizAttempts,
  userLessonProgress,
  userCourseProgress,
  learningBookmarks,
  userLessonNotes,
  userFlashcardProgress,
  learningActivityEvents,
} = require('../schema');
const { computeStreakAndWeeklyActivity } = require('../../services/learning/activityService');
const { syncUserLearningBadges } = require('../../services/learning/badgeService');
const { buildPersonalizedRecommendations } = require('../../services/learning/personalizationService');
const upgradeRepo = require('./learningUpgradeRepository');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(val) {
  return typeof val === 'string' && UUID_RE.test(val.trim());
}

/**
 * Strips answer keys and internal grading explanations from quiz payloads before public/student responses.
 */
function sanitizeQuizForPublic(quizRow, { randomize = false } = {}) {
  if (!quizRow) return null;
  const rawQuestions = Array.isArray(quizRow.questions) ? quizRow.questions : [];
  const mapped = rawQuestions.map((q, idx) => ({
    id: q.id || `q${idx + 1}`,
    format: q.format || 'multiple_choice',
    topic: q.topic || 'general',
    difficulty: q.difficulty || 'beginner',
    prompt: q.prompt,
    options: Array.isArray(q.options) ? [...q.options] : [],
    recommendedLessonCode: q.recommendedLessonCode || null,
    sortIndex: idx,
  }));

  if ((randomize || quizRow.randomizeOrder) && mapped.length > 1) {
    for (let i = mapped.length - 1; i > 0; i -= 1) {
      const j = crypto.randomInt(i + 1);
      [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
    }
  }

  return {
    id: quizRow.id,
    quizCode: quizRow.quizCode || `${quizRow.courseId}-quiz`,
    courseId: quizRow.courseId,
    lessonId: quizRow.lessonId || null,
    title: quizRow.title,
    description: quizRow.description || '',
    difficulty: quizRow.difficulty || 'beginner',
    category: quizRow.category || 'general',
    passingScorePct: Number(quizRow.passingScorePct) || 70,
    randomizeOrder: Boolean(quizRow.randomizeOrder),
    status: quizRow.status || 'published',
    questionCount: mapped.length,
    questions: mapped,
  };
}

// ===========================================================================
// LEGACY / SHARED REPOSITORY EXPORTS (Preserved for integration tests & reuse)
// ===========================================================================

async function listPublishedCourses(filterArg = {}) {
  const academy = typeof filterArg === 'string' ? filterArg : filterArg?.academy;
  const db = getDb();
  const conditions = [eq(learningCourses.status, 'published')];
  if (academy) conditions.push(eq(learningCourses.academy, academy));
  return db
    .select()
    .from(learningCourses)
    .where(and(...conditions))
    .orderBy(asc(learningCourses.sortOrder), desc(learningCourses.createdAt));
}

async function upsertCourse(data) {
  const db = getDb();
  const now = new Date();
  const [row] = await db
    .insert(learningCourses)
    .values({
      ...data,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: learningCourses.courseCode,
      set: {
        title: data.title,
        summary: data.summary,
        difficulty: data.difficulty,
        status: data.status,
        ...(data.academy ? { academy: data.academy } : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.overview !== undefined ? { overview: data.overview } : {}),
        ...(data.learningObjectives !== undefined ? { learningObjectives: data.learningObjectives } : {}),
        ...(data.estimatedMinutes !== undefined ? { estimatedMinutes: data.estimatedMinutes } : {}),
        ...(data.prerequisites !== undefined ? { prerequisites: data.prerequisites } : {}),
        ...(data.glossaryTerms !== undefined ? { glossaryTerms: data.glossaryTerms } : {}),
        ...(data.relatedCourseCodes !== undefined ? { relatedCourseCodes: data.relatedCourseCodes } : {}),
        ...(data.sources !== undefined ? { sources: data.sources } : {}),
        ...(data.topicTags !== undefined ? { topicTags: data.topicTags } : {}),
        ...(data.featured !== undefined ? { featured: Boolean(data.featured) } : {}),
        updatedAt: now,
      },
    })
    .returning();
  return row;
}

async function createChapter(courseId, data) {
  const db = getDb();
  const [row] = await db.insert(learningChapters).values({ courseId, ...data }).returning();
  return row;
}

async function upsertLesson(chapterId, data) {
  const db = getDb();
  const now = new Date();
  const [row] = await db
    .insert(learningLessons)
    .values({ chapterId, ...data, updatedAt: now })
    .onConflictDoUpdate({
      target: learningLessons.lessonCode,
      set: {
        title: data.title,
        body: data.body,
        status: data.status,
        ...(data.summary !== undefined ? { summary: data.summary } : {}),
        ...(data.sections !== undefined ? { sections: data.sections } : {}),
        ...(data.sources !== undefined ? { sources: data.sources } : {}),
        ...(data.glossaryTerms !== undefined ? { glossaryTerms: data.glossaryTerms } : {}),
        ...(data.estimatedMinutes !== undefined ? { estimatedMinutes: data.estimatedMinutes } : {}),
        updatedAt: now,
      },
    })
    .returning();
  return row;
}

async function markLessonProgress(userId, lessonId, { completed = false } = {}) {
  const db = getDb();
  const now = new Date();
  const [row] = await db
    .insert(userLessonProgress)
    .values({
      userId,
      lessonId,
      completed: Boolean(completed),
      completedAt: completed ? now : null,
      lastViewedAt: now,
    })
    .onConflictDoUpdate({
      target: [userLessonProgress.userId, userLessonProgress.lessonId],
      set: {
        completed: Boolean(completed),
        completedAt: completed ? now : null,
        lastViewedAt: now,
      },
    })
    .returning();
  return row;
}

async function listUserLessonProgress(userId) {
  const db = getDb();
  return db
    .select()
    .from(userLessonProgress)
    .where(eq(userLessonProgress.userId, userId))
    .orderBy(desc(userLessonProgress.lastViewedAt));
}

async function createQuiz(data) {
  const db = getDb();
  const [row] = await db.insert(learningQuizzes).values(data).returning();
  return row;
}

async function recordQuizAttempt(
  userId,
  quizId,
  { scorePct, passed, answers = [], topicBreakdown = {}, feedbackSnapshot = [] }
) {
  const db = getDb();
  const [row] = await db
    .insert(learningQuizAttempts)
    .values({
      userId,
      quizId,
      scorePct,
      passed: Boolean(passed),
      answers,
      topicBreakdown,
      feedbackSnapshot,
    })
    .returning();
  return row;
}

// ===========================================================================
// ENRICHED CATALOG, ACADEMIES, PATHS & COURSE DETAIL QUERIES
// ===========================================================================

async function buildPublishedCatalogIndex() {
  const db = getDb();
  const [academies, paths, courses, chapters, lessons, quizzes, learnerCountsRows] =
    await Promise.all([
      db
        .select()
        .from(learningAcademies)
        .where(eq(learningAcademies.status, 'published'))
        .orderBy(asc(learningAcademies.sortOrder)),
      db
        .select()
        .from(learningPaths)
        .where(eq(learningPaths.status, 'published'))
        .orderBy(asc(learningPaths.sortOrder)),
      db
        .select()
        .from(learningCourses)
        .where(eq(learningCourses.status, 'published'))
        .orderBy(asc(learningCourses.sortOrder), desc(learningCourses.createdAt)),
      db
        .select()
        .from(learningChapters)
        .orderBy(asc(learningChapters.sortOrder)),
      db
        .select({
          id: learningLessons.id,
          chapterId: learningLessons.chapterId,
          lessonCode: learningLessons.lessonCode,
          title: learningLessons.title,
          estimatedMinutes: learningLessons.estimatedMinutes,
          sortOrder: learningLessons.sortOrder,
          status: learningLessons.status,
        })
        .from(learningLessons)
        .where(eq(learningLessons.status, 'published'))
        .orderBy(asc(learningLessons.sortOrder)),
      db
        .select({
          id: learningQuizzes.id,
          courseId: learningQuizzes.courseId,
          quizCode: learningQuizzes.quizCode,
          title: learningQuizzes.title,
          description: learningQuizzes.description,
          difficulty: learningQuizzes.difficulty,
          category: learningQuizzes.category,
          passingScorePct: learningQuizzes.passingScorePct,
          randomizeOrder: learningQuizzes.randomizeOrder,
          status: learningQuizzes.status,
          questions: learningQuizzes.questions,
        })
        .from(learningQuizzes)
        .where(eq(learningQuizzes.status, 'published')),
      db
        .select({
          courseId: userCourseProgress.courseId,
          learnerCount: sql`count(*)::int`,
        })
        .from(userCourseProgress)
        .groupBy(userCourseProgress.courseId),
    ]);

  const chapterCourseMap = new Map();
  const chaptersByCourse = new Map();
  for (const ch of chapters) {
    chapterCourseMap.set(ch.id, ch.courseId);
    if (!chaptersByCourse.has(ch.courseId)) chaptersByCourse.set(ch.courseId, []);
    chaptersByCourse.get(ch.courseId).push(ch);
  }

  const lessonCountByCourse = new Map();
  const minutesByCourse = new Map();
  for (const l of lessons) {
    const courseId = chapterCourseMap.get(l.chapterId);
    if (!courseId) continue;
    lessonCountByCourse.set(courseId, (lessonCountByCourse.get(courseId) || 0) + 1);
    minutesByCourse.set(courseId, (minutesByCourse.get(courseId) || 0) + (l.estimatedMinutes || 5));
  }

  const quizByCourse = new Map();
  for (const q of quizzes) {
    if (q.courseId && !quizByCourse.has(q.courseId)) {
      quizByCourse.set(q.courseId, q);
    }
  }

  const learnerCountMap = new Map();
  for (const row of learnerCountsRows) {
    learnerCountMap.set(row.courseId, Number(row.learnerCount) || 0);
  }

  const enrichedCourses = courses.map((c) => {
    const lessonCount = lessonCountByCourse.get(c.id) || 0;
    const quiz = quizByCourse.get(c.id);
    const quizQuestionCount = Array.isArray(quiz?.questions) ? quiz.questions.length : 0;
    return {
      ...c,
      chapterCount: (chaptersByCourse.get(c.id) || []).length,
      lessonCount,
      estimatedMinutes: c.estimatedMinutes || minutesByCourse.get(c.id) || lessonCount * 5,
      quizId: quiz?.id || null,
      quizQuestionCount,
      passingScorePct: quiz?.passingScorePct || 70,
      learnerCount: learnerCountMap.get(c.id) || 0,
    };
  });

  return {
    academies,
    paths,
    courses: enrichedCourses,
    lessonsTotal: lessons.length,
    quizzesTotal: quizzes.length,
    questionsTotal: quizzes.reduce((acc, q) => acc + (Array.isArray(q.questions) ? q.questions.length : 0), 0),
    quizzes,
  };
}

async function getLearningOverview() {
  const index = await buildPublishedCatalogIndex();
  const courseByCode = new Map(index.courses.map((c) => [c.courseCode, c]));

  const academies = index.academies.map((a) => {
    const academyCourses = index.courses.filter((c) => c.academy === a.slug);
    return {
      ...a,
      courseCount: academyCourses.length,
      lessonCount: academyCourses.reduce((sum, c) => sum + c.lessonCount, 0),
      totalMinutes: academyCourses.reduce((sum, c) => sum + c.estimatedMinutes, 0),
    };
  });

  const paths = index.paths.map((p) => {
    const pathCourses = (Array.isArray(p.courseCodes) ? p.courseCodes : [])
      .map((code) => courseByCode.get(code))
      .filter(Boolean);
    return {
      ...p,
      courseCount: pathCourses.length,
      lessonCount: pathCourses.reduce((sum, c) => sum + c.lessonCount, 0),
      courses: pathCourses.map((c) => ({
        id: c.id,
        courseCode: c.courseCode,
        title: c.title,
        academy: c.academy,
        difficulty: c.difficulty,
        estimatedMinutes: c.estimatedMinutes,
        lessonCount: c.lessonCount,
      })),
    };
  });

  const featuredCourses = index.courses.filter((c) => c.featured);
  const deckList = await upgradeRepo.listFlashcardDecks({}).catch(() => []);
  const badgesList = await upgradeRepo.adminListBadgeDefinitions().catch(() => []);
  const activeBadgesCount = badgesList.filter((b) => (b.status || 'active') === 'active').length;

  return {
    totals: {
      academiesCount: academies.length,
      pathsCount: paths.length,
      coursesCount: index.courses.length,
      lessonsCount: index.lessonsTotal,
      quizzesCount: index.quizzesTotal,
      questionsCount: index.questionsTotal,
      flashcardDecksCount: deckList.length,
      flashcardsCount: deckList.reduce((sum, d) => sum + (Number(d.cardCount) || 0), 0),
      badgesCount: activeBadgesCount,
    },
    academies,
    paths,
    featuredCourses: featuredCourses.slice(0, 8),
  };
}

async function queryCatalogCourses({
  academy = '',
  search = '',
  difficulty = '',
  topic = '',
  maxMinutes = null,
  featured = false,
  sort = 'curriculum',
  page = 1,
  limit = 12,
} = {}) {
  const index = await buildPublishedCatalogIndex();
  const topicCounts = new Map();
  const difficultySet = new Set();

  for (const c of index.courses) {
    difficultySet.add(c.difficulty);
    for (const tag of Array.isArray(c.topicTags) ? c.topicTags : []) {
      const normalized = String(tag).trim().toLowerCase();
      if (normalized) topicCounts.set(normalized, (topicCounts.get(normalized) || 0) + 1);
    }
  }

  let filtered = index.courses;
  if (academy && academy !== 'all') {
    const aNorm = String(academy).trim().toLowerCase();
    filtered = filtered.filter((c) => String(c.academy).toLowerCase() === aNorm);
  }
  if (difficulty && difficulty !== 'all') {
    const dNorm = String(difficulty).trim().toLowerCase();
    filtered = filtered.filter((c) => String(c.difficulty).toLowerCase() === dNorm);
  }
  if (featured === true || featured === 'true') {
    filtered = filtered.filter((c) => Boolean(c.featured));
  }
  if (topic && topic !== 'all') {
    const tNorm = String(topic).trim().toLowerCase();
    filtered = filtered.filter(
      (c) =>
        (Array.isArray(c.topicTags) && c.topicTags.some((t) => String(t).toLowerCase() === tNorm)) ||
        String(c.category || '').toLowerCase() === tNorm
    );
  }
  const parsedMaxMinutes = Number(maxMinutes);
  if (Number.isFinite(parsedMaxMinutes) && parsedMaxMinutes > 0) {
    filtered = filtered.filter((c) => (c.estimatedMinutes || 0) <= parsedMaxMinutes);
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    filtered = filtered.filter((c) => {
      const hay = [
        c.title,
        c.summary,
        c.overview,
        c.category,
        c.academy,
        c.courseCode,
        ...(Array.isArray(c.topicTags) ? c.topicTags : []),
        ...(Array.isArray(c.glossaryTerms) ? c.glossaryTerms : []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sort === 'shortest') return (a.estimatedMinutes || 0) - (b.estimatedMinutes || 0);
    if (sort === 'longest') return (b.estimatedMinutes || 0) - (a.estimatedMinutes || 0);
    if (sort === 'popular') return (b.learnerCount || 0) - (a.learnerCount || 0) || a.sortOrder - b.sortOrder;
    return (a.sortOrder || 0) - (b.sortOrder || 0);
  });

  const safeLimit = Math.min(60, Math.max(1, Number(limit) || 12));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const start = (safePage - 1) * safeLimit;
  const items = sorted.slice(start, start + safeLimit);

  const popularTopics = Array.from(topicCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24)
    .map(([name, count]) => ({ name, count }));

  return {
    items,
    pagination: { page: safePage, limit: safeLimit, total, totalPages },
    facets: {
      topics: popularTopics,
      difficulties: Array.from(difficultySet),
    },
    totals: {
      academiesCount: index.academies.length,
      pathsCount: index.paths.length,
      coursesCount: index.courses.length,
      lessonsCount: index.lessonsTotal,
      quizzesCount: index.quizzesTotal,
    },
  };
}

async function listPublishedQuizzes({ academy = '', difficulty = '', search = '', page = 1, limit = 16 } = {}) {
  const index = await buildPublishedCatalogIndex();
  const courseMap = new Map(index.courses.map((c) => [c.id, c]));

  let items = index.quizzes
    .map((q) => {
      const course = courseMap.get(q.courseId);
      if (!course) return null;
      return {
        id: q.id,
        quizCode: q.quizCode,
        title: q.title,
        description: q.description,
        difficulty: q.difficulty || course.difficulty,
        category: q.category || course.category,
        passingScorePct: Number(q.passingScorePct) || 70,
        questionCount: Array.isArray(q.questions) ? q.questions.length : 0,
        courseCode: course.courseCode,
        courseTitle: course.title,
        academy: course.academy,
      };
    })
    .filter(Boolean);

  if (academy && academy !== 'all') {
    const aNorm = String(academy).toLowerCase();
    items = items.filter((q) => String(q.academy).toLowerCase() === aNorm);
  }
  if (difficulty && difficulty !== 'all') {
    const dNorm = String(difficulty).toLowerCase();
    items = items.filter((q) => String(q.difficulty).toLowerCase() === dNorm);
  }
  if (search && String(search).trim()) {
    const s = String(search).trim().toLowerCase();
    items = items.filter((q) =>
      `${q.title} ${q.courseTitle} ${q.category} ${q.academy}`.toLowerCase().includes(s)
    );
  }

  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 16));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const start = (safePage - 1) * safeLimit;

  return {
    items: items.slice(start, start + safeLimit),
    pagination: { page: safePage, limit: safeLimit, total, totalPages },
  };
}

async function getCourseDetailByCode(courseCode, { includeUnpublished = false } = {}) {
  const db = getDb();
  const [course] = await db
    .select()
    .from(learningCourses)
    .where(eq(learningCourses.courseCode, String(courseCode || '').trim()))
    .limit(1);

  if (!course || (!includeUnpublished && course.status !== 'published')) {
    return null;
  }

  const chapters = await db
    .select()
    .from(learningChapters)
    .where(eq(learningChapters.courseId, course.id))
    .orderBy(asc(learningChapters.sortOrder));

  const chapterIds = chapters.map((ch) => ch.id);
  const lessons =
    chapterIds.length > 0
      ? await db
          .select()
          .from(learningLessons)
          .where(inArray(learningLessons.chapterId, chapterIds))
          .orderBy(asc(learningLessons.sortOrder))
      : [];

  const chaptersWithLessons = chapters.map((ch) => ({
    ...ch,
    lessons: lessons.filter(
      (l) => l.chapterId === ch.id && (includeUnpublished || l.status === 'published')
    ),
  }));

  const quizConditions = includeUnpublished
    ? [eq(learningQuizzes.courseId, course.id)]
    : [eq(learningQuizzes.courseId, course.id), eq(learningQuizzes.status, 'published')];

  const [quizRow] = await db
    .select()
    .from(learningQuizzes)
    .where(and(...quizConditions))
    .limit(1);

  let relatedCourses = [];
  if (Array.isArray(course.relatedCourseCodes) && course.relatedCourseCodes.length > 0) {
    relatedCourses = await db
      .select({
        id: learningCourses.id,
        courseCode: learningCourses.courseCode,
        academy: learningCourses.academy,
        title: learningCourses.title,
        summary: learningCourses.summary,
        difficulty: learningCourses.difficulty,
        estimatedMinutes: learningCourses.estimatedMinutes,
      })
      .from(learningCourses)
      .where(
        and(
          inArray(learningCourses.courseCode, course.relatedCourseCodes),
          eq(learningCourses.status, 'published')
        )
      );
  }

  const allLessonsCount = chaptersWithLessons.reduce((sum, ch) => sum + ch.lessons.length, 0);

  return {
    course: {
      ...course,
      lessonCount: allLessonsCount,
    },
    chapters: chaptersWithLessons,
    quiz: includeUnpublished ? quizRow || null : sanitizeQuizForPublic(quizRow),
    relatedCourses,
  };
}

async function getPublishedQuizById(quizId) {
  if (!isUuid(quizId)) return null;
  const db = getDb();
  const [quiz] = await db
    .select()
    .from(learningQuizzes)
    .where(and(eq(learningQuizzes.id, quizId), eq(learningQuizzes.status, 'published')))
    .limit(1);
  return quiz || null;
}

// ===========================================================================
// AUTHENTICATED PROGRESS, COMPLETION, BADGES, BOOKMARKS & NOTES
// ===========================================================================

async function syncUserCourseProgress(userId, courseId, lastLessonId = null) {
  const db = getDb();
  const [course] = await db
    .select()
    .from(learningCourses)
    .where(eq(learningCourses.id, courseId))
    .limit(1);
  if (!course) return null;

  const chapters = await db
    .select({ id: learningChapters.id })
    .from(learningChapters)
    .where(eq(learningChapters.courseId, courseId));

  const chapterIds = chapters.map((c) => c.id);
  const courseLessons =
    chapterIds.length > 0
      ? await db
          .select({ id: learningLessons.id })
          .from(learningLessons)
          .where(and(inArray(learningLessons.chapterId, chapterIds), eq(learningLessons.status, 'published')))
      : [];

  const lessonIds = courseLessons.map((l) => l.id);
  const totalLessonsCount = lessonIds.length;

  let completedLessonsCount = 0;
  if (totalLessonsCount > 0) {
    const completedRows = await db
      .select({ lessonId: userLessonProgress.lessonId })
      .from(userLessonProgress)
      .where(
        and(
          eq(userLessonProgress.userId, userId),
          inArray(userLessonProgress.lessonId, lessonIds),
          eq(userLessonProgress.completed, true)
        )
      );
    completedLessonsCount = completedRows.length;
  }

  const completionPct =
    totalLessonsCount > 0 ? Math.min(100, Math.round((completedLessonsCount / totalLessonsCount) * 100)) : 0;

  const [courseQuiz] = await db
    .select({ id: learningQuizzes.id })
    .from(learningQuizzes)
    .where(and(eq(learningQuizzes.courseId, courseId), eq(learningQuizzes.status, 'published')))
    .limit(1);

  let quizPassed = true;
  if (courseQuiz?.id) {
    const passedAttempt = await db
      .select({ id: learningQuizAttempts.id })
      .from(learningQuizAttempts)
      .where(
        and(
          eq(learningQuizAttempts.userId, userId),
          eq(learningQuizAttempts.quizId, courseQuiz.id),
          eq(learningQuizAttempts.passed, true)
        )
      )
      .limit(1);
    quizPassed = passedAttempt.length > 0;
  }

  const isCourseCompleted = totalLessonsCount > 0 && completedLessonsCount >= totalLessonsCount && quizPassed;
  const now = new Date();

  const [existing] = await db
    .select()
    .from(userCourseProgress)
    .where(and(eq(userCourseProgress.userId, userId), eq(userCourseProgress.courseId, courseId)))
    .limit(1);

  const completedAt = isCourseCompleted ? existing?.completedAt || now : existing?.completedAt || null;
  const resolvedLastLessonId = lastLessonId || existing?.lastLessonId || null;

  const [saved] = await db
    .insert(userCourseProgress)
    .values({
      userId,
      courseId,
      lastLessonId: resolvedLastLessonId,
      completedLessonsCount,
      totalLessonsCount,
      completionPct,
      startedAt: existing?.startedAt || now,
      completedAt,
      lastAccessedAt: now,
    })
    .onConflictDoUpdate({
      target: [userCourseProgress.userId, userCourseProgress.courseId],
      set: {
        ...(resolvedLastLessonId ? { lastLessonId: resolvedLastLessonId } : {}),
        completedLessonsCount,
        totalLessonsCount,
        completionPct,
        completedAt,
        lastAccessedAt: now,
      },
    })
    .returning();

  const newlyCompletedCourse = Boolean(isCourseCompleted && !existing?.completedAt);
  if (newlyCompletedCourse) {
    await upgradeRepo
      .recordLearningActivityEvent(userId, {
        eventType: 'course_completed',
        targetType: 'course',
        targetId: course.courseCode,
        topic: course.academy,
        durationMinutes: 0,
        metadata: { courseId: course.id, title: course.title },
      })
      .catch(() => null);
  }

  return {
    id: saved.id,
    userId: saved.userId,
    courseId: saved.courseId,
    lastLessonId: saved.lastLessonId,
    completedLessonsCount: saved.completedLessonsCount,
    totalLessonsCount: saved.totalLessonsCount,
    completionPct: saved.completionPct,
    startedAt: saved.startedAt,
    completedAt: saved.completedAt,
    lastAccessedAt: saved.lastAccessedAt,
    isCompleted: isCourseCompleted,
    newlyCompletedCourse,
  };
}

async function recordCourseVisit(userId, courseCode, lessonId = null) {
  const db = getDb();
  const [course] = await db
    .select()
    .from(learningCourses)
    .where(and(eq(learningCourses.courseCode, courseCode), eq(learningCourses.status, 'published')))
    .limit(1);
  if (!course) return null;

  const safeLessonId = isUuid(lessonId) ? lessonId : null;
  if (safeLessonId) {
    await upgradeRepo
      .recordLearningActivityEvent(userId, {
        eventType: 'lesson_viewed',
        targetType: 'lesson',
        targetId: safeLessonId,
        topic: course.academy,
        durationMinutes: 0,
        metadata: { courseCode: course.courseCode },
      })
      .catch(() => null);
  }
  return syncUserCourseProgress(userId, course.id, safeLessonId);
}

async function completeLessonAndSyncCourse(userId, lessonId) {
  if (!isUuid(lessonId)) return { notFound: true };
  const db = getDb();
  const rows = await db
    .select({
      lessonId: learningLessons.id,
      lessonCode: learningLessons.lessonCode,
      lessonStatus: learningLessons.status,
      estimatedMinutes: learningLessons.estimatedMinutes,
      chapterId: learningLessons.chapterId,
      courseId: learningChapters.courseId,
    })
    .from(learningLessons)
    .innerJoin(learningChapters, eq(learningLessons.chapterId, learningChapters.id))
    .where(eq(learningLessons.id, lessonId))
    .limit(1);

  if (!rows[0] || rows[0].lessonStatus !== 'published') {
    return { notFound: true };
  }

  const [existingProg] = await db
    .select()
    .from(userLessonProgress)
    .where(and(eq(userLessonProgress.userId, userId), eq(userLessonProgress.lessonId, lessonId)))
    .limit(1);

  const progress = await markLessonProgress(userId, lessonId, { completed: true });
  if (!existingProg?.completed) {
    await upgradeRepo
      .recordLearningActivityEvent(userId, {
        eventType: 'lesson_completed',
        targetType: 'lesson',
        targetId: lessonId,
        topic: rows[0].lessonCode,
        durationMinutes: Number(rows[0].estimatedMinutes) || 5,
        metadata: { courseId: rows[0].courseId },
      })
      .catch(() => null);
  }

  const courseProgress = await syncUserCourseProgress(userId, rows[0].courseId, lessonId);
  const dashboard = await getUserLearningDashboard(userId, { includeRecommendations: false }).catch(
    () => null
  );
  return {
    notFound: false,
    progress,
    courseProgress,
    newlyAwardedBadges: dashboard?.newlyAwardedBadges || [],
    streak: dashboard?.streak || null,
    dailyGoal: dashboard?.dailyGoal || null,
  };
}

async function gradeAndRecordQuizAttempt(userId, quizId, submittedAnswers) {
  const quiz = await getPublishedQuizById(quizId);
  if (!quiz) return { notFound: true };

  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
  if (questions.length === 0) return { badRequest: 'Quiz has no scorable questions.' };

  const answersMap = new Map();
  if (Array.isArray(submittedAnswers)) {
    submittedAnswers.forEach((entry, idx) => {
      if (entry && typeof entry === 'object' && entry.questionId !== undefined) {
        answersMap.set(String(entry.questionId), {
          single: entry.selectedOptionIndex !== undefined ? Number(entry.selectedOptionIndex) : null,
          multi: Array.isArray(entry.selectedOptionIndices)
            ? [...new Set(entry.selectedOptionIndices.map(Number).filter(Number.isInteger))].sort((a, b) => a - b)
            : null,
        });
      } else {
        const q = questions[idx];
        if (q) {
          answersMap.set(String(q.id || `q${idx + 1}`), {
            single: Number(entry),
            multi: null,
          });
        }
      }
    });
  } else if (submittedAnswers && typeof submittedAnswers === 'object') {
    Object.entries(submittedAnswers).forEach(([qid, val]) => {
      if (Array.isArray(val)) {
        answersMap.set(String(qid), {
          single: null,
          multi: [...new Set(val.map(Number).filter(Number.isInteger))].sort((a, b) => a - b),
        });
      } else {
        answersMap.set(String(qid), { single: Number(val), multi: null });
      }
    });
  }

  let correctCount = 0;
  const topicAgg = {};

  const feedback = questions.map((q, idx) => {
    const qId = String(q.id || `q${idx + 1}`);
    const format = q.format || 'multiple_choice';
    const topic = String(q.topic || quiz.category || 'general').toLowerCase().trim();
    const entry = answersMap.get(qId) || { single: null, multi: null };

    let isCorrect = false;
    let selectedOptionIndex = null;
    let selectedOptionIndices = null;
    let correctOptionIndex = Number.isInteger(q.correctOptionIndex) ? q.correctOptionIndex : null;
    let correctOptionIndices = null;

    if (format === 'multi_select' && Array.isArray(q.correctOptionIndices)) {
      correctOptionIndices = [...new Set(q.correctOptionIndices.map(Number).filter(Number.isInteger))].sort((a, b) => a - b);
      selectedOptionIndices = entry.multi || (Number.isInteger(entry.single) && entry.single >= 0 ? [entry.single] : []);
      isCorrect =
        selectedOptionIndices.length === correctOptionIndices.length &&
        selectedOptionIndices.every((v, i) => v === correctOptionIndices[i]);
    } else {
      selectedOptionIndex = Number.isInteger(entry.single) && entry.single >= 0 ? entry.single : null;
      isCorrect = selectedOptionIndex !== null && selectedOptionIndex === q.correctOptionIndex;
    }

    if (isCorrect) correctCount += 1;

    if (!topicAgg[topic]) {
      topicAgg[topic] = { correct: 0, total: 0, pct: 0, recommendedLessonCodes: [] };
    }
    topicAgg[topic].total += 1;
    if (isCorrect) topicAgg[topic].correct += 1;
    if (q.recommendedLessonCode && !topicAgg[topic].recommendedLessonCodes.includes(q.recommendedLessonCode)) {
      topicAgg[topic].recommendedLessonCodes.push(q.recommendedLessonCode);
    }

    return {
      questionId: qId,
      format,
      topic,
      prompt: q.prompt,
      options: Array.isArray(q.options) ? q.options : [],
      correct: isCorrect,
      selectedOptionIndex,
      selectedOptionIndices,
      correctOptionIndex,
      correctOptionIndices,
      recommendedLessonCode: q.recommendedLessonCode || null,
      explanation: isCorrect
        ? q.explanation || ''
        : q.incorrectExplanation || q.explanation || '',
    };
  });

  const topicBreakdown = {};
  const weakTopics = [];
  for (const [topic, s] of Object.entries(topicAgg)) {
    const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
    topicBreakdown[topic] = { ...s, pct };
    if (pct < 75) weakTopics.push({ topic, ...s, pct });
  }
  weakTopics.sort((a, b) => a.pct - b.pct);

  const scorePct = Math.round((correctCount / questions.length) * 100);
  const passed = scorePct >= (Number(quiz.passingScorePct) || 70);

  const attempt = await recordQuizAttempt(userId, quiz.id, {
    scorePct,
    passed,
    answers: feedback.map((f) => ({
      questionId: f.questionId,
      selectedOptionIndex: f.selectedOptionIndex,
      selectedOptionIndices: f.selectedOptionIndices,
      correct: f.correct,
    })),
    topicBreakdown,
    feedbackSnapshot: feedback,
  });

  await upgradeRepo
    .recordLearningActivityEvent(userId, {
      eventType: 'quiz_attempted',
      targetType: 'quiz',
      targetId: quiz.id,
      topic: quiz.category || 'general',
      durationMinutes: Math.max(2, Math.round(questions.length * 0.8)),
      metadata: { scorePct, passed, courseId: quiz.courseId },
    })
    .catch(() => null);

  const courseProgress = quiz.courseId ? await syncUserCourseProgress(userId, quiz.courseId, null) : null;

  // Lookup recommended revision lessons for missed topics
  const recCodes = [...new Set(feedback.filter((f) => !f.correct && f.recommendedLessonCode).map((f) => f.recommendedLessonCode))];
  let recommendedRevisionLessons = [];
  if (recCodes.length > 0) {
    const db = getDb();
    recommendedRevisionLessons = await db
      .select({
        lessonId: learningLessons.id,
        lessonCode: learningLessons.lessonCode,
        title: learningLessons.title,
        courseCode: learningCourses.courseCode,
        courseTitle: learningCourses.title,
      })
      .from(learningLessons)
      .innerJoin(learningChapters, eq(learningLessons.chapterId, learningChapters.id))
      .innerJoin(learningCourses, eq(learningChapters.courseId, learningCourses.id))
      .where(and(inArray(learningLessons.lessonCode, recCodes), eq(learningLessons.status, 'published')));
  }

  const dashboard = await getUserLearningDashboard(userId, { includeRecommendations: false }).catch(
    () => null
  );

  return {
    notFound: false,
    attempt,
    scorePct,
    passed,
    correctCount,
    totalCount: questions.length,
    passingScorePct: Number(quiz.passingScorePct) || 70,
    feedback,
    topicBreakdown,
    weakTopics,
    recommendedRevisionLessons,
    courseProgress,
    newlyAwardedBadges: dashboard?.newlyAwardedBadges || [],
    streak: dashboard?.streak || null,
    dailyGoal: dashboard?.dailyGoal || null,
  };
}

// ===========================================================================
// BOOKMARKS & PERSONAL NOTES (Strictly owner-scoped by userId)
// ===========================================================================

async function listUserBookmarks(userId) {
  const db = getDb();
  const rows = await db
    .select({
      id: learningBookmarks.id,
      itemType: learningBookmarks.itemType,
      courseId: learningBookmarks.courseId,
      lessonId: learningBookmarks.lessonId,
      createdAt: learningBookmarks.createdAt,
      courseCode: learningCourses.courseCode,
      courseTitle: learningCourses.title,
      academy: learningCourses.academy,
      lessonCode: learningLessons.lessonCode,
      lessonTitle: learningLessons.title,
    })
    .from(learningBookmarks)
    .innerJoin(learningCourses, eq(learningBookmarks.courseId, learningCourses.id))
    .leftJoin(learningLessons, eq(learningBookmarks.lessonId, learningLessons.id))
    .where(eq(learningBookmarks.userId, userId))
    .orderBy(desc(learningBookmarks.createdAt));
  return rows;
}

async function addUserBookmark(userId, { itemType = 'course', courseId = null, courseCode = null, lessonId = null }) {
  const db = getDb();
  let resolvedCourseId = isUuid(courseId) ? courseId : null;
  let resolvedLessonId = isUuid(lessonId) ? lessonId : null;

  if (itemType === 'lesson') {
    if (!resolvedLessonId) return { badRequest: 'Valid lessonId is required for lesson bookmark.' };
    const lessonRow = await db
      .select({ id: learningLessons.id, courseId: learningChapters.courseId })
      .from(learningLessons)
      .innerJoin(learningChapters, eq(learningLessons.chapterId, learningChapters.id))
      .where(and(eq(learningLessons.id, resolvedLessonId), eq(learningLessons.status, 'published')))
      .limit(1);
    if (!lessonRow[0]) return { notFound: true };
    resolvedCourseId = lessonRow[0].courseId;
  } else {
    if (!resolvedCourseId && courseCode) {
      const [c] = await db
        .select({ id: learningCourses.id })
        .from(learningCourses)
        .where(and(eq(learningCourses.courseCode, String(courseCode).trim()), eq(learningCourses.status, 'published')))
        .limit(1);
      if (c) resolvedCourseId = c.id;
    }
    if (!resolvedCourseId) return { badRequest: 'Valid courseId or courseCode is required for course bookmark.' };
    const [courseCheck] = await db
      .select({ id: learningCourses.id })
      .from(learningCourses)
      .where(and(eq(learningCourses.id, resolvedCourseId), eq(learningCourses.status, 'published')))
      .limit(1);
    if (!courseCheck) return { notFound: true };
    resolvedLessonId = null;
  }

  const existing = await db
    .select()
    .from(learningBookmarks)
    .where(
      and(
        eq(learningBookmarks.userId, userId),
        eq(learningBookmarks.itemType, itemType === 'lesson' ? 'lesson' : 'course'),
        eq(learningBookmarks.courseId, resolvedCourseId),
        resolvedLessonId ? eq(learningBookmarks.lessonId, resolvedLessonId) : sql`${learningBookmarks.lessonId} IS NULL`
      )
    )
    .limit(1);

  if (existing[0]) {
    return { bookmark: existing[0], created: false };
  }

  const [created] = await db
    .insert(learningBookmarks)
    .values({
      userId,
      itemType: itemType === 'lesson' ? 'lesson' : 'course',
      courseId: resolvedCourseId,
      lessonId: resolvedLessonId,
    })
    .returning();
  return { bookmark: created, created: true };
}

async function removeUserBookmark(userId, bookmarkId) {
  if (!isUuid(bookmarkId)) return { notFound: true };
  const db = getDb();
  const deleted = await db
    .delete(learningBookmarks)
    .where(and(eq(learningBookmarks.id, bookmarkId), eq(learningBookmarks.userId, userId)))
    .returning();
  if (deleted.length === 0) return { notFound: true };
  return { removed: deleted[0] };
}

async function listUserNotes(userId, { lessonId = null, courseId = null } = {}) {
  const db = getDb();
  const conditions = [eq(userLessonNotes.userId, userId)];
  if (isUuid(lessonId)) conditions.push(eq(userLessonNotes.lessonId, lessonId));
  if (isUuid(courseId)) conditions.push(eq(userLessonNotes.courseId, courseId));

  return db
    .select({
      id: userLessonNotes.id,
      courseId: userLessonNotes.courseId,
      lessonId: userLessonNotes.lessonId,
      content: userLessonNotes.content,
      createdAt: userLessonNotes.createdAt,
      updatedAt: userLessonNotes.updatedAt,
      courseCode: learningCourses.courseCode,
      courseTitle: learningCourses.title,
      academy: learningCourses.academy,
      lessonCode: learningLessons.lessonCode,
      lessonTitle: learningLessons.title,
    })
    .from(userLessonNotes)
    .innerJoin(learningCourses, eq(userLessonNotes.courseId, learningCourses.id))
    .innerJoin(learningLessons, eq(userLessonNotes.lessonId, learningLessons.id))
    .where(and(...conditions))
    .orderBy(desc(userLessonNotes.updatedAt));
}

async function upsertUserLessonNote(userId, lessonId, content) {
  if (!isUuid(lessonId)) return { badRequest: 'Invalid lessonId.' };
  const cleanText = String(content || '').trim().slice(0, 4000);
  if (!cleanText) return { badRequest: 'Note content cannot be empty.' };

  const db = getDb();
  const lessonRow = await db
    .select({ id: learningLessons.id, courseId: learningChapters.courseId })
    .from(learningLessons)
    .innerJoin(learningChapters, eq(learningLessons.chapterId, learningChapters.id))
    .where(and(eq(learningLessons.id, lessonId), eq(learningLessons.status, 'published')))
    .limit(1);
  if (!lessonRow[0]) return { notFound: true };

  const now = new Date();
  const [saved] = await db
    .insert(userLessonNotes)
    .values({
      userId,
      courseId: lessonRow[0].courseId,
      lessonId,
      content: cleanText,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [userLessonNotes.userId, userLessonNotes.lessonId],
      set: {
        content: cleanText,
        updatedAt: now,
      },
    })
    .returning();

  return { note: saved };
}

async function deleteUserNote(userId, noteId) {
  if (!isUuid(noteId)) return { notFound: true };
  const db = getDb();
  const deleted = await db
    .delete(userLessonNotes)
    .where(and(eq(userLessonNotes.id, noteId), eq(userLessonNotes.userId, userId)))
    .returning();
  if (deleted.length === 0) return { notFound: true };
  return { removed: deleted[0] };
}

// ===========================================================================
// COMPREHENSIVE USER LEARNING WORKSPACE DASHBOARD
// ===========================================================================

function computeLearningMilestones({
  lessonsCompleted,
  quizzesPassed,
  coursesCompleted,
  academiesExploredCount,
  academyCompletedCounts,
  notesCount,
}) {
  return [
    {
      id: 'first-lesson',
      title: 'First Step Completed',
      description: 'Complete your first published Learning Hub lesson.',
      unlocked: lessonsCompleted >= 1,
      progressText: `${Math.min(1, lessonsCompleted)} / 1 lesson`,
    },
    {
      id: 'five-lessons',
      title: 'Curious Reader',
      description: 'Complete 5 lessons across personal-care modules.',
      unlocked: lessonsCompleted >= 5,
      progressText: `${Math.min(5, lessonsCompleted)} / 5 lessons`,
    },
    {
      id: 'first-quiz-pass',
      title: 'Knowledge Checked',
      description: 'Pass your first backend-graded course quiz.',
      unlocked: quizzesPassed >= 1,
      progressText: `${Math.min(1, quizzesPassed)} / 1 quiz passed`,
    },
    {
      id: 'first-course',
      title: 'Course Graduate',
      description: 'Complete all lessons and pass the quiz for 1 full course.',
      unlocked: coursesCompleted >= 1,
      progressText: `${Math.min(1, coursesCompleted)} / 1 course`,
    },
    {
      id: 'multi-academy',
      title: 'Well-Rounded Explorer',
      description: 'Study across 3 or more academies (Skin, Hair, Ingredients, Products, Routines, Safety).',
      unlocked: academiesExploredCount >= 3,
      progressText: `${Math.min(3, academiesExploredCount)} / 3 academies`,
    },
    {
      id: 'active-note-taker',
      title: 'Mindful Note Keeper',
      description: 'Save personal study notes in 2 or more lessons.',
      unlocked: notesCount >= 2,
      progressText: `${Math.min(2, notesCount)} / 2 notes`,
    },
    {
      id: 'five-courses',
      title: 'Personal Care Scholar',
      description: 'Earn full completion recognition across 5 courses.',
      unlocked: coursesCompleted >= 5,
      progressText: `${Math.min(5, coursesCompleted)} / 5 courses`,
    },
    {
      id: 'skincare-specialist',
      title: 'Skincare Foundations Scholar',
      description: 'Complete 3 courses in Skincare Foundations.',
      unlocked: (academyCompletedCounts.skincare || 0) >= 3,
      progressText: `${Math.min(3, academyCompletedCounts.skincare || 0)} / 3 courses`,
    },
  ];
}

async function getUserLearningDashboard(userId, { includeRecommendations = true } = {}) {
  const db = getDb();
  const [
    progressRows,
    attemptRows,
    courseProgressRows,
    bookmarks,
    notes,
    coursesAll,
    chaptersAll,
    lessonsAll,
    quizzesAll,
    pathsAll,
    profile,
    activityEvents,
    flashcardRows,
    recentlyViewed,
    weakData,
  ] = await Promise.all([
    db
      .select()
      .from(userLessonProgress)
      .where(eq(userLessonProgress.userId, userId))
      .orderBy(desc(userLessonProgress.lastViewedAt)),
    db
      .select()
      .from(learningQuizAttempts)
      .where(eq(learningQuizAttempts.userId, userId))
      .orderBy(desc(learningQuizAttempts.attemptedAt)),
    db
      .select()
      .from(userCourseProgress)
      .where(eq(userCourseProgress.userId, userId))
      .orderBy(desc(userCourseProgress.lastAccessedAt)),
    listUserBookmarks(userId),
    listUserNotes(userId),
    db
      .select()
      .from(learningCourses)
      .where(eq(learningCourses.status, 'published'))
      .orderBy(asc(learningCourses.sortOrder)),
    db.select().from(learningChapters).orderBy(asc(learningChapters.sortOrder)),
    db
      .select({
        id: learningLessons.id,
        chapterId: learningLessons.chapterId,
        lessonCode: learningLessons.lessonCode,
        title: learningLessons.title,
        sortOrder: learningLessons.sortOrder,
        status: learningLessons.status,
      })
      .from(learningLessons)
      .where(eq(learningLessons.status, 'published'))
      .orderBy(asc(learningLessons.sortOrder)),
    db
      .select({
        id: learningQuizzes.id,
        courseId: learningQuizzes.courseId,
        title: learningQuizzes.title,
        passingScorePct: learningQuizzes.passingScorePct,
      })
      .from(learningQuizzes),
    includeRecommendations
      ? db.select().from(learningPaths).where(eq(learningPaths.status, 'published')).orderBy(asc(learningPaths.sortOrder))
      : Promise.resolve([]),
    upgradeRepo.getUserLearningProfile(userId),
    db
      .select()
      .from(learningActivityEvents)
      .where(eq(learningActivityEvents.userId, userId))
      .orderBy(desc(learningActivityEvents.createdAt))
      .limit(500),
    db.select().from(userFlashcardProgress).where(eq(userFlashcardProgress.userId, userId)),
    includeRecommendations ? upgradeRepo.listUserRecentlyViewedLessons(userId, 8) : Promise.resolve([]),
    includeRecommendations ? upgradeRepo.getUserWeakTopicsAndMissedQuestions(userId) : Promise.resolve({ topicScores: [], weakTopics: [] }),
  ]);

  const completedLessonIds = progressRows.filter((p) => p.completed).map((p) => p.lessonId);
  const completedSet = new Set(completedLessonIds);

  const courseById = new Map(coursesAll.map((c) => [c.id, c]));
  const quizById = new Map(quizzesAll.map((q) => [q.id, q]));
  const quizByCourseId = new Map(quizzesAll.map((q) => [q.courseId, q]));
  const chaptersByCourse = new Map();
  for (const ch of chaptersAll) {
    if (!chaptersByCourse.has(ch.courseId)) chaptersByCourse.set(ch.courseId, []);
    chaptersByCourse.get(ch.courseId).push(ch);
  }
  const lessonsByChapter = new Map();
  const lessonById = new Map();
  const chapterById = new Map(chaptersAll.map((ch) => [ch.id, ch]));
  for (const l of lessonsAll) {
    lessonById.set(l.id, l);
    if (!lessonsByChapter.has(l.chapterId)) lessonsByChapter.set(l.chapterId, []);
    lessonsByChapter.get(l.chapterId).push(l);
  }

  const enrichedAttempts = attemptRows.map((a) => {
    const q = quizById.get(a.quizId);
    const c = q ? courseById.get(q.courseId) : null;
    return {
      ...a,
      quizTitle: q?.title || 'Course Quiz',
      passingScorePct: q?.passingScorePct || 70,
      courseCode: c?.courseCode || null,
      courseTitle: c?.title || null,
      academy: c?.academy || null,
    };
  });

  // Best attempt per quizId
  const bestByQuizId = new Map();
  for (const a of attemptRows) {
    const prev = bestByQuizId.get(a.quizId);
    if (!prev || a.scorePct > prev.scorePct || (!prev.passed && a.passed)) {
      bestByQuizId.set(a.quizId, a);
    }
  }

  // Merge userCourseProgress with any courses that have completed lessons/attempts before course-visit row
  const trackedCourseMap = new Map(courseProgressRows.map((cp) => [cp.courseId, cp]));
  for (const lId of completedLessonIds) {
    const lesson = lessonById.get(lId);
    const ch = lesson ? chapterById.get(lesson.chapterId) : null;
    if (ch?.courseId && !trackedCourseMap.has(ch.courseId)) {
      trackedCourseMap.set(ch.courseId, {
        courseId: ch.courseId,
        lastLessonId: lId,
        lastAccessedAt: new Date(),
      });
    }
  }

  const coursesInProgress = [];
  const completedCourses = [];
  const academiesExplored = new Set();
  const academyCompletedCounts = {};
  const academyLessonCounts = {};

  for (const lId of completedLessonIds) {
    const lesson = lessonById.get(lId);
    const ch = lesson ? chapterById.get(lesson.chapterId) : null;
    const c = ch ? courseById.get(ch.courseId) : null;
    if (c?.academy) {
      academyLessonCounts[c.academy] = (academyLessonCounts[c.academy] || 0) + 1;
      academiesExplored.add(c.academy);
    }
  }

  let advancedCoursesCompleted = 0;
  for (const [courseId, cp] of trackedCourseMap.entries()) {
    const course = courseById.get(courseId);
    if (!course) continue;
    academiesExplored.add(course.academy);

    const chs = chaptersByCourse.get(courseId) || [];
    const orderedLessons = chs.flatMap((ch) => lessonsByChapter.get(ch.id) || []);
    const totalLessons = orderedLessons.length;
    const completedLessons = orderedLessons.filter((l) => completedSet.has(l.id)).length;
    const pct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
    const quiz = quizByCourseId.get(courseId);
    const bestAttempt = quiz ? bestByQuizId.get(quiz.id) : null;
    const quizPassed = Boolean(bestAttempt?.passed);
    const nextLesson = orderedLessons.find((l) => !completedSet.has(l.id)) || orderedLessons[0] || null;
    const isCompleted = Boolean(cp.completedAt) || (totalLessons > 0 && completedLessons >= totalLessons && (!quiz || quizPassed));

    const item = {
      courseId: course.id,
      courseCode: course.courseCode,
      title: course.title,
      academy: course.academy,
      difficulty: course.difficulty,
      estimatedMinutes: course.estimatedMinutes,
      completedLessonsCount: completedLessons,
      totalLessonsCount: totalLessons,
      completionPct: pct,
      quizPassed,
      bestScorePct: bestAttempt ? bestAttempt.scorePct : null,
      lastLessonId: cp.lastLessonId || null,
      nextLessonId: nextLesson?.id || null,
      nextLessonCode: nextLesson?.lessonCode || null,
      nextLessonTitle: nextLesson?.title || null,
      lastAccessedAt: cp.lastAccessedAt,
      completedAt: cp.completedAt || null,
      isCompleted,
    };

    if (isCompleted) {
      completedCourses.push(item);
      academyCompletedCounts[course.academy] = (academyCompletedCounts[course.academy] || 0) + 1;
      if (course.difficulty === 'advanced') advancedCoursesCompleted += 1;
    } else if (completedLessons > 0 || cp.lastLessonId || cp.lastAccessedAt) {
      coursesInProgress.push(item);
    }
  }

  coursesInProgress.sort((a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt));
  completedCourses.sort((a, b) => new Date(b.completedAt || b.lastAccessedAt) - new Date(a.completedAt || a.lastAccessedAt));

  const recentCourse = coursesInProgress[0] || completedCourses[0] || null;
  const passedQuizzesCount = new Set(
    attemptRows.filter((a) => a.passed).map((a) => a.quizId)
  ).size;
  const bestScoresByQuiz = new Map();
  for (const [qId, best] of bestByQuizId.entries()) {
    bestScoresByQuiz.set(qId, Number(best.scorePct) || 0);
  }
  const quizzesAtOrAbove80 = Array.from(bestScoresByQuiz.values()).filter((s) => s >= 80).length;
  const avgQuizScore =
    attemptRows.length > 0
      ? Math.round(attemptRows.reduce((s, a) => s + (Number(a.scorePct) || 0), 0) / attemptRows.length)
      : null;

  const flashcardReviewsCount = flashcardRows.reduce((sum, r) => sum + (Number(r.reviewCount) || 0), 0);
  const flashcardStats = {
    totalCardsReviewed: flashcardRows.length,
    totalReviewCount: flashcardReviewsCount,
    understoodCount: flashcardRows.filter((r) => r.status === 'understood').length,
    needsRevisionCount: flashcardRows.filter((r) => r.status === 'needs_revision').length,
  };

  const activityStats = computeStreakAndWeeklyActivity(activityEvents, {
    timeZone: profile?.studyTimezone || 'UTC',
    dailyGoalLessons: profile?.dailyGoalLessons || 2,
    dailyGoalMinutes: profile?.dailyGoalMinutes || 15,
  });

  const badgeResult = await syncUserLearningBadges(userId, {
    lessonsCompleted: completedLessonIds.length,
    coursesCompleted: completedCourses.length,
    academiesExploredCount: academiesExplored.size,
    academyLessonCounts,
    academyCompletedCounts,
    quizzesAtOrAbove80,
    bestScoresByQuiz,
    flashcardReviewsCount,
    currentStreakDays: activityStats.streak.currentStreakDays,
    longestStreakDays: activityStats.streak.longestStreakDays,
    daysGoalAchievedCount: activityStats.dailyGoal.daysGoalAchievedCount,
    advancedCoursesCompleted,
    notesCount: notes.length,
  }).catch(() => ({
    badges: [],
    earnedBadges: [],
    upcomingBadges: [],
    newlyAwardedBadges: [],
    unseenCount: 0,
  }));

  // Optional personalized recommendations using real skin/hair profiles + learning signals
  let recommendations = null;
  if (includeRecommendations) {
    let skinProfile = null;
    let hairProfile = null;
    try {
      const SkinProfile = require('../../models/SkinProfile');
      const HairProfile = require('../../models/HairProfile');
      const [sp, hp] = await Promise.all([
        SkinProfile.findOne({ userId }).catch(() => null),
        HairProfile.findOne({ userId }).catch(() => null),
      ]);
      skinProfile = sp ? (typeof sp.toObject === 'function' ? sp.toObject() : sp) : null;
      hairProfile = hp ? (typeof hp.toObject === 'function' ? hp.toObject() : hp) : null;
    } catch {
      // Optional enrichment only
    }

    const courseByCode = new Map(coursesAll.map((c) => [c.courseCode, c]));
    const enrichedPaths = pathsAll.map((p) => ({
      ...p,
      courses: (Array.isArray(p.courseCodes) ? p.courseCodes : [])
        .map((code) => courseByCode.get(code))
        .filter(Boolean)
        .map((c) => ({
          id: c.id,
          courseCode: c.courseCode,
          title: c.title,
          academy: c.academy,
          difficulty: c.difficulty,
          estimatedMinutes: c.estimatedMinutes,
        })),
    }));

    const lessonsWithCourse = lessonsAll.map((l) => ({
      ...l,
      courseId: chapterById.get(l.chapterId)?.courseId || null,
    }));

    recommendations = buildPersonalizedRecommendations({
      profile,
      skinProfile,
      hairProfile,
      courses: coursesAll.map((c) => ({
        ...c,
        lessonCount: (chaptersByCourse.get(c.id) || []).reduce(
          (acc, ch) => acc + (lessonsByChapter.get(ch.id) || []).length,
          0
        ),
      })),
      paths: enrichedPaths,
      lessons: lessonsWithCourse,
      completedLessonIds,
      coursesInProgress,
      completedCourses,
      weakTopics: weakData.weakTopics || [],
      flashcardNeedsRevision: flashcardRows.filter((f) => f.status === 'needs_revision'),
      bookmarks,
    });
  }

  // Backward-compatible milestones view derived strictly from earned/locked badges
  const milestones = badgeResult.badges.map((b) => ({
    id: b.badgeCode,
    title: b.title,
    description: b.description,
    unlocked: b.earned,
    progressText: b.progressText,
  }));

  return {
    profile: profile || {
      interests: [],
      knowledgeLevel: 'beginner',
      dailyGoalLessons: 2,
      dailyGoalMinutes: 15,
      studyTimezone: 'UTC',
      onboardingCompleted: false,
    },
    completedLessonIds,
    attempts: enrichedAttempts,
    summary: {
      lessonsCompleted: completedLessonIds.length,
      totalPublishedLessons: lessonsAll.length,
      coursesStarted: coursesInProgress.length + completedCourses.length,
      coursesCompleted: completedCourses.length,
      badgesEarned: badgeResult.earnedBadges.length,
      totalBadges: badgeResult.badges.length,
      quizzesAttempted: new Set(attemptRows.map((a) => a.quizId)).size,
      quizzesPassed: passedQuizzesCount,
      averageQuizScorePct: avgQuizScore,
      bookmarksCount: bookmarks.length,
      notesCount: notes.length,
      academiesExplored: academiesExplored.size,
      currentStreakDays: activityStats.streak.currentStreakDays,
      longestStreakDays: activityStats.streak.longestStreakDays,
      flashcardsReviewed: flashcardStats.totalReviewCount,
    },
    streak: activityStats.streak,
    dailyGoal: activityStats.dailyGoal,
    weeklySummary: activityStats.weeklySummary,
    weeklyTotals: activityStats.weeklyTotals,
    badges: badgeResult.badges,
    earnedBadges: badgeResult.earnedBadges,
    upcomingBadges: badgeResult.upcomingBadges,
    newlyAwardedBadges: badgeResult.newlyAwardedBadges,
    unseenBadgesCount: badgeResult.unseenCount,
    flashcardStats,
    topicScores: weakData.topicScores || [],
    weakTopics: weakData.weakTopics || [],
    recentlyViewed,
    recommendations,
    recentCourse,
    coursesInProgress,
    completedCourses,
    bookmarks,
    notes,
    milestones,
  };
}

// ===========================================================================
// ADMIN CMS LEARNING HELPERS
// ===========================================================================

async function adminListLearningCourses({ status = '', academy = '', search = '' } = {}) {
  const db = getDb();
  const [academies, courses, chapters, lessons, quizzes] = await Promise.all([
    db.select().from(learningAcademies).orderBy(asc(learningAcademies.sortOrder)),
    db.select().from(learningCourses).orderBy(asc(learningCourses.sortOrder), desc(learningCourses.createdAt)),
    db.select().from(learningChapters).orderBy(asc(learningChapters.sortOrder)),
    db
      .select({
        id: learningLessons.id,
        chapterId: learningLessons.chapterId,
        lessonCode: learningLessons.lessonCode,
        title: learningLessons.title,
        status: learningLessons.status,
      })
      .from(learningLessons),
    db
      .select({
        id: learningQuizzes.id,
        courseId: learningQuizzes.courseId,
        title: learningQuizzes.title,
        questions: learningQuizzes.questions,
      })
      .from(learningQuizzes),
  ]);

  const chapterCourseMap = new Map(chapters.map((ch) => [ch.id, ch.courseId]));
  const lessonCountMap = new Map();
  for (const l of lessons) {
    const cid = chapterCourseMap.get(l.chapterId);
    if (cid) lessonCountMap.set(cid, (lessonCountMap.get(cid) || 0) + 1);
  }
  const quizMap = new Map(quizzes.map((q) => [q.courseId, q]));

  let items = courses.map((c) => {
    const q = quizMap.get(c.id);
    return {
      ...c,
      lessonCount: lessonCountMap.get(c.id) || 0,
      hasQuiz: Boolean(q),
      quizQuestionCount: Array.isArray(q?.questions) ? q.questions.length : 0,
    };
  });

  if (status && status !== 'all') {
    items = items.filter((c) => c.status === status);
  }
  if (academy && academy !== 'all') {
    items = items.filter((c) => c.academy === academy);
  }
  if (search && String(search).trim()) {
    const s = String(search).trim().toLowerCase();
    items = items.filter((c) =>
      `${c.title} ${c.courseCode} ${c.category || ''} ${c.academy}`.toLowerCase().includes(s)
    );
  }

  return { academies, items };
}

async function adminGetCourseFull(courseIdOrCode) {
  const db = getDb();
  const key = String(courseIdOrCode || '').trim();
  if (!key) return null;

  const condition = isUuid(key)
    ? eq(learningCourses.id, key)
    : eq(learningCourses.courseCode, key);

  const [course] = await db.select().from(learningCourses).where(condition).limit(1);
  if (!course) return null;
  return getCourseDetailByCode(course.courseCode, { includeUnpublished: true });
}

async function adminCreateCourse(payload) {
  const db = getDb();
  const now = new Date();
  const rawCode = String(payload.courseCode || payload.title || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
  if (!rawCode) return { badRequest: 'A valid courseCode or title is required.' };

  const existing = await db
    .select({ id: learningCourses.id })
    .from(learningCourses)
    .where(eq(learningCourses.courseCode, rawCode))
    .limit(1);
  if (existing[0]) return { conflict: 'A course with that courseCode already exists.' };

  const [created] = await db
    .insert(learningCourses)
    .values({
      courseCode: rawCode,
      academy: payload.academy || 'skincare',
      title: String(payload.title || rawCode).slice(0, 200),
      summary: String(payload.summary || '').slice(0, 2000),
      overview: String(payload.overview || payload.summary || '').slice(0, 4000),
      category: String(payload.category || payload.academy || 'General').slice(0, 80),
      difficulty: ['beginner', 'intermediate', 'advanced'].includes(payload.difficulty)
        ? payload.difficulty
        : 'beginner',
      estimatedMinutes: Math.max(5, Number(payload.estimatedMinutes) || 20),
      learningObjectives: Array.isArray(payload.learningObjectives) ? payload.learningObjectives : [],
      prerequisites: Array.isArray(payload.prerequisites) ? payload.prerequisites : [],
      relatedCourseCodes: Array.isArray(payload.relatedCourseCodes) ? payload.relatedCourseCodes : [],
      topicTags: Array.isArray(payload.topicTags) ? payload.topicTags : [],
      sources: Array.isArray(payload.sources) ? payload.sources : [],
      featured: Boolean(payload.featured),
      status: 'draft', // New courses enter draft safely until published by authorized role
      sortOrder: Number(payload.sortOrder) || 999,
      metadata: { nonClinical: true, createdViaCms: true },
      updatedAt: now,
    })
    .returning();

  // Ensure initial default chapter exists so lessons can be added right away
  await db.insert(learningChapters).values({
    courseId: created.id,
    title: payload.defaultChapterTitle || 'Core Lessons',
    summary: 'Structured learning module',
    sortOrder: 1,
  });

  return { course: created };
}

async function adminUpdateCourse(courseIdOrCode, payload) {
  const db = getDb();
  const key = String(courseIdOrCode || '').trim();
  const condition = isUuid(key) ? eq(learningCourses.id, key) : eq(learningCourses.courseCode, key);
  const [existing] = await db.select().from(learningCourses).where(condition).limit(1);
  if (!existing) return { notFound: true };

  const updates = { updatedAt: new Date() };
  if (payload.title !== undefined) updates.title = String(payload.title).slice(0, 200);
  if (payload.academy !== undefined) updates.academy = String(payload.academy).slice(0, 40);
  if (payload.summary !== undefined) updates.summary = String(payload.summary).slice(0, 2000);
  if (payload.overview !== undefined) updates.overview = String(payload.overview).slice(0, 4000);
  if (payload.category !== undefined) updates.category = String(payload.category).slice(0, 80);
  if (payload.difficulty !== undefined && ['beginner', 'intermediate', 'advanced'].includes(payload.difficulty)) {
    updates.difficulty = payload.difficulty;
  }
  if (payload.estimatedMinutes !== undefined) {
    updates.estimatedMinutes = Math.max(5, Number(payload.estimatedMinutes) || existing.estimatedMinutes);
  }
  if (Array.isArray(payload.learningObjectives)) updates.learningObjectives = payload.learningObjectives;
  if (Array.isArray(payload.topicTags)) updates.topicTags = payload.topicTags;
  if (Array.isArray(payload.sources)) updates.sources = payload.sources;
  if (Array.isArray(payload.relatedCourseCodes)) updates.relatedCourseCodes = payload.relatedCourseCodes;
  if (payload.featured !== undefined) updates.featured = Boolean(payload.featured);
  if (payload.sortOrder !== undefined) updates.sortOrder = Number(payload.sortOrder) || existing.sortOrder;

  const [updated] = await db
    .update(learningCourses)
    .set(updates)
    .where(eq(learningCourses.id, existing.id))
    .returning();
  return { course: updated };
}

async function adminSetCourseStatus(courseIdOrCode, status) {
  if (!['draft', 'review_needed', 'published', 'archived'].includes(status)) {
    return { badRequest: 'Unsupported publication status.' };
  }
  const db = getDb();
  const key = String(courseIdOrCode || '').trim();
  const condition = isUuid(key) ? eq(learningCourses.id, key) : eq(learningCourses.courseCode, key);
  const [existing] = await db.select().from(learningCourses).where(condition).limit(1);
  if (!existing) return { notFound: true };

  const now = new Date();
  const [updated] = await db
    .update(learningCourses)
    .set({
      status,
      ...(status === 'published' ? { publishedAt: now } : {}),
      updatedAt: now,
    })
    .where(eq(learningCourses.id, existing.id))
    .returning();

  // Also ensure chapters/lessons match publication status cleanly when explicitly publishing or archiving via CMS
  if (status === 'published') {
    const chs = await db
      .select({ id: learningChapters.id })
      .from(learningChapters)
      .where(eq(learningChapters.courseId, existing.id));
    if (chs.length > 0) {
      await db
        .update(learningLessons)
        .set({ status: 'published', updatedAt: now })
        .where(
          and(
            inArray(learningLessons.chapterId, chs.map((c) => c.id)),
            eq(learningLessons.status, 'draft')
          )
        );
    }
  }

  return { course: updated };
}

async function adminUpsertChapter(courseIdOrCode, payload) {
  const db = getDb();
  const key = String(courseIdOrCode || '').trim();
  const condition = isUuid(key) ? eq(learningCourses.id, key) : eq(learningCourses.courseCode, key);
  const [course] = await db.select().from(learningCourses).where(condition).limit(1);
  if (!course) return { notFound: true };

  if (payload.chapterId && isUuid(payload.chapterId)) {
    const [updated] = await db
      .update(learningChapters)
      .set({
        ...(payload.title !== undefined ? { title: String(payload.title).slice(0, 200) } : {}),
        ...(payload.summary !== undefined ? { summary: String(payload.summary).slice(0, 1000) } : {}),
        ...(payload.sortOrder !== undefined ? { sortOrder: Number(payload.sortOrder) } : {}),
      })
      .where(and(eq(learningChapters.id, payload.chapterId), eq(learningChapters.courseId, course.id)))
      .returning();
    if (!updated) return { notFound: true };
    return { chapter: updated };
  }

  const existingChs = await db
    .select({ sortOrder: learningChapters.sortOrder })
    .from(learningChapters)
    .where(eq(learningChapters.courseId, course.id));
  const nextOrder = Math.max(0, ...existingChs.map((c) => Number(c.sortOrder) || 0)) + 1;

  const [created] = await db
    .insert(learningChapters)
    .values({
      courseId: course.id,
      title: String(payload.title || 'New Chapter').slice(0, 200),
      summary: String(payload.summary || '').slice(0, 1000),
      sortOrder: Number(payload.sortOrder) || nextOrder,
    })
    .returning();
  return { chapter: created };
}

async function adminReorderChapters(courseIdOrCode, orderedChapterIds = []) {
  const db = getDb();
  const key = String(courseIdOrCode || '').trim();
  const condition = isUuid(key) ? eq(learningCourses.id, key) : eq(learningCourses.courseCode, key);
  const [course] = await db.select().from(learningCourses).where(condition).limit(1);
  if (!course) return { notFound: true };

  for (let i = 0; i < orderedChapterIds.length; i += 1) {
    const chId = orderedChapterIds[i];
    if (!isUuid(chId)) continue;
    await db
      .update(learningChapters)
      .set({ sortOrder: i + 1 })
      .where(and(eq(learningChapters.id, chId), eq(learningChapters.courseId, course.id)));
  }

  const chapters = await db
    .select()
    .from(learningChapters)
    .where(eq(learningChapters.courseId, course.id))
    .orderBy(asc(learningChapters.sortOrder));
  return { chapters };
}

function validateLessonSourcesArray(rawSources) {
  if (!Array.isArray(rawSources)) return { valid: true, sources: undefined };
  const clean = [];
  for (const s of rawSources.slice(0, 20)) {
    if (!s || typeof s !== 'object') continue;
    const title = String(s.title || '').trim().slice(0, 200);
    const publisher = String(s.publisher || '').trim().slice(0, 160);
    const url = String(s.url || '').trim();
    if (!title || !publisher || !url) {
      return { valid: false, error: 'Each lesson reference must include title, publisher, and URL.' };
    }
    try {
      const parsed = new URL(url);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        return { valid: false, error: `Reference URL must use http or https: ${url}` };
      }
    } catch {
      return { valid: false, error: `Invalid reference URL: ${url}` };
    }
    clean.push({
      id: s.id ? String(s.id).slice(0, 80) : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60),
      title,
      publisher,
      url,
      ...(s.reviewedDate ? { reviewedDate: String(s.reviewedDate).slice(0, 32) } : {}),
    });
  }
  return { valid: true, sources: clean };
}

function rebuildPlainLessonBody(sections = {}, sources = []) {
  const parts = [];
  if (sections.introduction) parts.push(`## 1. Introduction\n${sections.introduction}`);
  if (Array.isArray(sections.learningObjectives) && sections.learningObjectives.length > 0) {
    parts.push(`## 2. Learning Objectives\n${sections.learningObjectives.map((x) => `- ${x}`).join('\n')}`);
  }
  if (sections.detailedExplanation) parts.push(`## 3. Detailed Explanation\n${sections.detailedExplanation}`);
  if (Array.isArray(sections.practicalExamples) && sections.practicalExamples.length > 0) {
    parts.push(`## 4. Practical Examples\n${sections.practicalExamples.map((x) => `- ${x}`).join('\n')}`);
  }
  if (Array.isArray(sections.stepByStep) && sections.stepByStep.length > 0) {
    parts.push(`## 5. Step-by-Step Guidance\n${sections.stepByStep.map((x, idx) => `${idx + 1}. ${x}`).join('\n')}`);
  }
  if (Array.isArray(sections.commonMistakes) && sections.commonMistakes.length > 0) {
    parts.push(`## 6. Common Mistakes\n${sections.commonMistakes.map((x) => `- ${x}`).join('\n')}`);
  }
  if (sections.precautions) parts.push(`## 7. Important Precautions\n${sections.precautions}`);
  if (Array.isArray(sections.keyTakeaways) && sections.keyTakeaways.length > 0) {
    parts.push(`## 8. Key Takeaways\n${sections.keyTakeaways.map((x) => `- ${x}`).join('\n')}`);
  }
  if (Array.isArray(sections.relatedTopics) && sections.relatedTopics.length > 0) {
    parts.push(`## 9. Related Topics\n${sections.relatedTopics.join(' · ')}`);
  }
  if (Array.isArray(sources) && sources.length > 0) {
    parts.push(`## 10. References & Further Reading\n${sources.map((s) => `- ${s.publisher}: ${s.title} (${s.url})`).join('\n')}`);
  }
  return parts.join('\n\n');
}

async function adminCreateOrUpdateLesson(payload, existingLessonIdOrCode = null) {
  const db = getDb();
  const now = new Date();

  if (payload.contentType === 'video') {
    return { badRequest: 'Video lessons are not supported in RadiantSkincare Learning Hub.' };
  }
  if (payload.visualAid && typeof payload.visualAid === 'object' && payload.visualAid.type === 'video') {
    return { badRequest: 'Video visual aids are not supported in RadiantSkincare Learning Hub.' };
  }

  let validatedSources;
  if (payload.sources !== undefined) {
    const check = validateLessonSourcesArray(payload.sources);
    if (!check.valid) return { badRequest: check.error };
    validatedSources = check.sources;
  }

  if (existingLessonIdOrCode) {
    const key = String(existingLessonIdOrCode).trim();
    const cond = isUuid(key) ? eq(learningLessons.id, key) : eq(learningLessons.lessonCode, key);
    const [existing] = await db.select().from(learningLessons).where(cond).limit(1);
    if (!existing) return { notFound: true };

    const updates = { updatedAt: now };
    if (payload.title !== undefined) {
      const cleanTitle = String(payload.title).trim().slice(0, 200);
      if (!cleanTitle) return { badRequest: 'Lesson title cannot be empty.' };
      updates.title = cleanTitle;
    }
    if (payload.summary !== undefined) updates.summary = String(payload.summary).slice(0, 2000);
    // Merge structured sections without losing existing fields
    let nextSections = existing.sections && typeof existing.sections === 'object' ? { ...existing.sections } : {};
    if (payload.sections !== undefined && typeof payload.sections === 'object') {
      nextSections = { ...nextSections, ...payload.sections };
      if (validatedSources !== undefined) nextSections.references = validatedSources;
      updates.sections = nextSections;
    } else if (validatedSources !== undefined) {
      nextSections = { ...nextSections, references: validatedSources };
      updates.sections = nextSections;
    }
    const effectiveSources = validatedSources !== undefined ? validatedSources : existing.sources || [];
    if (validatedSources !== undefined) updates.sources = validatedSources;
    if (payload.body !== undefined && payload.sections === undefined) {
      updates.body = String(payload.body);
    } else if (payload.sections !== undefined || validatedSources !== undefined) {
      const rebuilt = rebuildPlainLessonBody(nextSections, effectiveSources);
      updates.body = rebuilt || String(payload.body ?? existing.body ?? '');
    }
    if (payload.visualAid !== undefined) {
      updates.visualAid = payload.visualAid && typeof payload.visualAid === 'object' ? payload.visualAid : null;
    }
    if (Array.isArray(payload.glossaryTerms)) updates.glossaryTerms = payload.glossaryTerms;
    if (payload.estimatedMinutes !== undefined) {
      updates.estimatedMinutes = Math.max(2, Number(payload.estimatedMinutes) || 5);
    }
    if (payload.sortOrder !== undefined) updates.sortOrder = Number(payload.sortOrder);
    if (
      payload.status !== undefined &&
      ['draft', 'review_needed', 'published', 'archived'].includes(payload.status)
    ) {
      updates.status = payload.status;
    }

    const [updated] = await db
      .update(learningLessons)
      .set(updates)
      .where(eq(learningLessons.id, existing.id))
      .returning();
    return { lesson: updated };
  }

  let chapterId = payload.chapterId;
  if (!isUuid(chapterId) && payload.courseCode) {
    const [course] = await db
      .select({ id: learningCourses.id })
      .from(learningCourses)
      .where(eq(learningCourses.courseCode, String(payload.courseCode).trim()))
      .limit(1);
    if (course) {
      const [firstChapter] = await db
        .select({ id: learningChapters.id })
        .from(learningChapters)
        .where(eq(learningChapters.courseId, course.id))
        .orderBy(asc(learningChapters.sortOrder))
        .limit(1);
      chapterId = firstChapter?.id;
    }
  }
  if (!isUuid(chapterId)) return { badRequest: 'Valid chapterId or courseCode is required.' };

  const rawCode = String(payload.lessonCode || payload.title || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
  if (!rawCode) return { badRequest: 'Valid lessonCode or title is required.' };

  const conflict = await db
    .select({ id: learningLessons.id })
    .from(learningLessons)
    .where(eq(learningLessons.lessonCode, rawCode))
    .limit(1);
  if (conflict[0]) return { conflict: 'Lesson code already exists.' };

  const [created] = await db
    .insert(learningLessons)
    .values({
      chapterId,
      lessonCode: rawCode,
      title: String(payload.title || rawCode).slice(0, 200),
      contentType: 'article',
      summary: String(payload.summary || '').slice(0, 2000),
      body: String(payload.body || payload.summary || ''),
      sections: payload.sections && typeof payload.sections === 'object' ? payload.sections : {},
      sources: Array.isArray(payload.sources) ? payload.sources : [],
      glossaryTerms: Array.isArray(payload.glossaryTerms) ? payload.glossaryTerms : [],
      visualAid: payload.visualAid && typeof payload.visualAid === 'object' ? payload.visualAid : null,
      estimatedMinutes: Math.max(2, Number(payload.estimatedMinutes) || 5),
      sortOrder: Number(payload.sortOrder) || 99,
      status: ['published', 'draft'].includes(payload.status) ? payload.status : 'draft',
      updatedAt: now,
    })
    .returning();

  return { lesson: created };
}

async function adminUpsertCourseQuiz(courseIdOrCode, payload) {
  const db = getDb();
  const key = String(courseIdOrCode || '').trim();
  const condition = isUuid(key) ? eq(learningCourses.id, key) : eq(learningCourses.courseCode, key);
  const [course] = await db.select().from(learningCourses).where(condition).limit(1);
  if (!course) return { notFound: true };

  const rawQuestions = Array.isArray(payload.questions) ? payload.questions : [];
  if (rawQuestions.length === 0) {
    return { badRequest: 'Quiz must have at least one question.' };
  }
  const questions = [];
  for (let idx = 0; idx < rawQuestions.length; idx += 1) {
    const q = rawQuestions[idx] || {};
    const prompt = String(q.prompt || '').trim().slice(0, 600);
    const options = Array.isArray(q.options)
      ? q.options.map((o) => String(o || '').trim().slice(0, 300)).filter(Boolean).slice(0, 6)
      : [];
    if (!prompt) {
      return { badRequest: `Question ${idx + 1} is missing its prompt.` };
    }
    if (options.length < 2) {
      return { badRequest: `Question ${idx + 1} must include at least 2 non-empty answer options.` };
    }
    const format = ['multiple_choice', 'scenario', 'true_false', 'multi_select'].includes(q.format)
      ? q.format
      : 'multiple_choice';
    const rawIdx = Number(q.correctOptionIndex);
    let correctOptionIndex = Number.isInteger(rawIdx) ? rawIdx : 0;
    let correctOptionIndices;
    if (format === 'multi_select') {
      correctOptionIndices = Array.isArray(q.correctOptionIndices)
        ? [...new Set(q.correctOptionIndices.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < options.length))].sort((a, b) => a - b)
        : [];
      if (correctOptionIndices.length === 0) {
        return { badRequest: `Multi-select question ${idx + 1} must select at least 1 valid correct option.` };
      }
      correctOptionIndex = correctOptionIndices[0];
    } else if (correctOptionIndex < 0 || correctOptionIndex >= options.length) {
      return { badRequest: `Question ${idx + 1} has an out-of-range correctOptionIndex.` };
    }
    questions.push({
      id: String(q.id || `q${idx + 1}`).slice(0, 32),
      format,
      topic: String(q.topic || 'general').trim().toLowerCase().slice(0, 64),
      difficulty: ['beginner', 'intermediate', 'advanced'].includes(q.difficulty)
        ? q.difficulty
        : 'beginner',
      prompt,
      options,
      correctOptionIndex,
      ...(correctOptionIndices ? { correctOptionIndices } : {}),
      explanation: String(q.explanation || '').trim().slice(0, 800),
      incorrectExplanation: String(q.incorrectExplanation || q.explanation || '').trim().slice(0, 800),
      recommendedLessonCode: q.recommendedLessonCode ? String(q.recommendedLessonCode).slice(0, 80) : null,
    });
  }

  const now = new Date();
  const [existing] = await db
    .select()
    .from(learningQuizzes)
    .where(eq(learningQuizzes.courseId, course.id))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(learningQuizzes)
      .set({
        title: String(payload.title || existing.title).slice(0, 200),
        description: String(payload.description ?? existing.description ?? '').slice(0, 1000),
        passingScorePct: Math.min(100, Math.max(40, Number(payload.passingScorePct) || existing.passingScorePct || 70)),
        randomizeOrder: payload.randomizeOrder !== undefined ? Boolean(payload.randomizeOrder) : existing.randomizeOrder,
        questions,
        updatedAt: now,
      })
      .where(eq(learningQuizzes.id, existing.id))
      .returning();
    return { quiz: updated };
  }

  const [created] = await db
    .insert(learningQuizzes)
    .values({
      courseId: course.id,
      quizCode: `${course.courseCode}-quiz`,
      title: String(payload.title || `${course.title} Knowledge Check`).slice(0, 200),
      description: String(payload.description || '').slice(0, 1000),
      difficulty: course.difficulty || 'beginner',
      category: course.category || course.academy,
      passingScorePct: Math.min(100, Math.max(40, Number(payload.passingScorePct) || 70)),
      randomizeOrder: Boolean(payload.randomizeOrder),
      status: 'published',
      questions,
      updatedAt: now,
    })
    .returning();
  return { quiz: created };
}

module.exports = {
  isUuid,
  sanitizeQuizForPublic,
  listPublishedCourses,
  upsertCourse,
  createChapter,
  upsertLesson,
  markLessonProgress,
  listUserLessonProgress,
  createQuiz,
  recordQuizAttempt,
  getLearningOverview,
  queryCatalogCourses,
  listPublishedQuizzes,
  getCourseDetailByCode,
  getPublishedQuizById,
  syncUserCourseProgress,
  recordCourseVisit,
  completeLessonAndSyncCourse,
  gradeAndRecordQuizAttempt,
  listUserBookmarks,
  addUserBookmark,
  removeUserBookmark,
  listUserNotes,
  upsertUserLessonNote,
  deleteUserNote,
  getUserLearningDashboard,
  adminListLearningCourses,
  adminGetCourseFull,
  adminCreateCourse,
  adminUpdateCourse,
  adminSetCourseStatus,
  adminUpsertChapter,
  adminReorderChapters,
  adminCreateOrUpdateLesson,
  adminUpsertCourseQuiz,
  ...upgradeRepo,
};
