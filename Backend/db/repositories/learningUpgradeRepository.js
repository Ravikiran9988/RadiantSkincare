/**
 * Learning Hub Complete Upgrade repository extensions:
 * - Learner profiles & daily goals
 * - Activity event logging (recently viewed, streaks, goals, weekly summary)
 * - Flashcard decks, cards & spaced-review progress
 * - Revision center (weak topics, missed quiz answers, flagged flashcards)
 * - Global search across courses, lessons, academies, flashcards & ingredients
 * - Admin CMS management for academies, paths, flashcards, badges & analytics
 */

const { and, asc, desc, eq, ilike, inArray, or, sql } = require('drizzle-orm');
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
  learningUserProfiles,
  learningFlashcardDecks,
  learningFlashcards,
  userFlashcardProgress,
  learningBadgeDefinitions,
  userLearningBadges,
  learningActivityEvents,
  ingredients,
} = require('../schema');
const { getDateKeyInTimezone, normalizeTimezone } = require('../../services/learning/activityService');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VALID_INTERESTS = new Set([
  'skincare',
  'haircare',
  'ingredients',
  'routines',
  'products',
  'beauty_education',
]);
const VALID_LEVELS = new Set(['beginner', 'intermediate', 'advanced']);
const VALID_RULE_TYPES = new Set([
  'lessons_completed',
  'courses_completed',
  'academies_explored',
  'academy_progress',
  'high_score_quizzes',
  'flashcard_reviews',
  'streak_days',
  'daily_goal_hits',
  'single_academy_courses',
  'advanced_courses',
  'notes_saved',
]);

function isUuid(val) {
  return typeof val === 'string' && UUID_RE.test(val.trim());
}

function slugify(raw, maxLen = 72) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
}

// ===========================================================================
// 1. LEARNER PROFILE & PREFERENCES
// ===========================================================================

async function getUserLearningProfile(userId) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(learningUserProfiles)
    .where(eq(learningUserProfiles.userId, userId))
    .limit(1);
  return row || null;
}

async function upsertUserLearningProfile(userId, payload = {}) {
  const db = getDb();
  const now = new Date();
  const existing = await getUserLearningProfile(userId);

  const rawInterests = Array.isArray(payload.interests) ? payload.interests : existing?.interests || [];
  const interests = [...new Set(rawInterests.map((i) => String(i || '').trim().toLowerCase()).filter((i) => VALID_INTERESTS.has(i)))];
  const knowledgeLevel = VALID_LEVELS.has(payload.knowledgeLevel)
    ? payload.knowledgeLevel
    : existing?.knowledgeLevel || 'beginner';
  const dailyGoalLessons = Math.max(
    1,
    Math.min(20, Number(payload.dailyGoalLessons ?? existing?.dailyGoalLessons ?? 2) || 2)
  );
  const dailyGoalMinutes = Math.max(
    5,
    Math.min(180, Number(payload.dailyGoalMinutes ?? existing?.dailyGoalMinutes ?? 15) || 15)
  );
  const studyTimezone = normalizeTimezone(payload.studyTimezone ?? existing?.studyTimezone ?? 'UTC');
  const onboardingCompleted =
    payload.onboardingCompleted !== undefined
      ? Boolean(payload.onboardingCompleted)
      : true;

  const [saved] = await db
    .insert(learningUserProfiles)
    .values({
      userId,
      interests,
      knowledgeLevel,
      dailyGoalLessons,
      dailyGoalMinutes,
      studyTimezone,
      onboardingCompleted,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: learningUserProfiles.userId,
      set: {
        interests,
        knowledgeLevel,
        dailyGoalLessons,
        dailyGoalMinutes,
        studyTimezone,
        onboardingCompleted,
        updatedAt: now,
      },
    })
    .returning();

  return saved;
}

// ===========================================================================
// 2. LEARNING ACTIVITY EVENTS (Streaks, Daily Goals, Weekly Summary, Recently Viewed)
// ===========================================================================

async function recordLearningActivityEvent(
  userId,
  {
    eventType,
    targetType = null,
    targetId = null,
    topic = null,
    durationMinutes = 0,
    metadata = {},
    timeZone = null,
  }
) {
  if (!userId || !eventType) return null;
  const db = getDb();
  let tz = timeZone;
  if (!tz) {
    const prof = await getUserLearningProfile(userId);
    tz = prof?.studyTimezone || 'UTC';
  }
  const dateKey = getDateKeyInTimezone(new Date(), tz);
  const [row] = await db
    .insert(learningActivityEvents)
    .values({
      userId,
      eventType: String(eventType).slice(0, 40),
      targetType: targetType ? String(targetType).slice(0, 32) : null,
      targetId: targetId ? String(targetId).slice(0, 120) : null,
      topic: topic ? String(topic).slice(0, 80) : null,
      durationMinutes: Math.max(0, Math.min(240, Math.round(Number(durationMinutes) || 0))),
      dateKey,
      metadata: metadata && typeof metadata === 'object' ? metadata : {},
    })
    .returning();
  return row;
}

async function listUserRecentlyViewedLessons(userId, limit = 8) {
  const db = getDb();
  const events = await db
    .select()
    .from(learningActivityEvents)
    .where(
      and(
        eq(learningActivityEvents.userId, userId),
        eq(learningActivityEvents.eventType, 'lesson_viewed')
      )
    )
    .orderBy(desc(learningActivityEvents.createdAt))
    .limit(60);

  const seenLessonIds = new Set();
  const orderedIds = [];
  const viewedAtMap = new Map();
  for (const ev of events) {
    if (!ev.targetId || !isUuid(ev.targetId) || seenLessonIds.has(ev.targetId)) continue;
    seenLessonIds.add(ev.targetId);
    orderedIds.push(ev.targetId);
    viewedAtMap.set(ev.targetId, ev.createdAt);
    if (orderedIds.length >= limit) break;
  }
  if (orderedIds.length === 0) return [];

  const rows = await db
    .select({
      lessonId: learningLessons.id,
      lessonCode: learningLessons.lessonCode,
      title: learningLessons.title,
      estimatedMinutes: learningLessons.estimatedMinutes,
      chapterId: learningLessons.chapterId,
      courseCode: learningCourses.courseCode,
      courseTitle: learningCourses.title,
      academy: learningCourses.academy,
    })
    .from(learningLessons)
    .innerJoin(learningChapters, eq(learningLessons.chapterId, learningChapters.id))
    .innerJoin(learningCourses, eq(learningChapters.courseId, learningCourses.id))
    .where(and(inArray(learningLessons.id, orderedIds), eq(learningLessons.status, 'published')));

  const rowMap = new Map(rows.map((r) => [r.lessonId, r]));
  return orderedIds
    .map((id) => {
      const r = rowMap.get(id);
      if (!r) return null;
      return { ...r, viewedAt: viewedAtMap.get(id) };
    })
    .filter(Boolean);
}

// ===========================================================================
// 3. FLASHCARDS & ACTIVE RECALL PROGRESS
// ===========================================================================

async function listFlashcardDecks({ academy = '', topic = '', difficulty = '', search = '', userId = null } = {}) {
  const db = getDb();
  const [decks, cards, userProgress] = await Promise.all([
    db
      .select()
      .from(learningFlashcardDecks)
      .where(eq(learningFlashcardDecks.status, 'published'))
      .orderBy(asc(learningFlashcardDecks.sortOrder)),
    db
      .select({
        id: learningFlashcards.id,
        deckId: learningFlashcards.deckId,
      })
      .from(learningFlashcards)
      .where(eq(learningFlashcards.status, 'published')),
    userId
      ? db.select().from(userFlashcardProgress).where(eq(userFlashcardProgress.userId, userId))
      : Promise.resolve([]),
  ]);

  const progressByCard = new Map(userProgress.map((p) => [p.flashcardId, p]));
  const cardIdsByDeck = new Map();
  for (const c of cards) {
    if (!cardIdsByDeck.has(c.deckId)) cardIdsByDeck.set(c.deckId, []);
    cardIdsByDeck.get(c.deckId).push(c.id);
  }

  let items = decks.map((d) => {
    const deckCardIds = cardIdsByDeck.get(d.id) || [];
    let understoodCount = 0;
    let needsRevisionCount = 0;
    for (const cid of deckCardIds) {
      const p = progressByCard.get(cid);
      if (p?.status === 'understood') understoodCount += 1;
      else if (p?.status === 'needs_revision') needsRevisionCount += 1;
    }
    return {
      ...d,
      cardCount: deckCardIds.length,
      understoodCount,
      needsRevisionCount,
      masteryPct: deckCardIds.length > 0 ? Math.round((understoodCount / deckCardIds.length) * 100) : 0,
    };
  });

  if (academy && academy !== 'all') {
    const aNorm = String(academy).toLowerCase();
    items = items.filter((d) => String(d.academy).toLowerCase() === aNorm);
  }
  if (topic && topic !== 'all') {
    const tNorm = String(topic).toLowerCase();
    items = items.filter((d) => String(d.topic).toLowerCase() === tNorm);
  }
  if (difficulty && difficulty !== 'all') {
    const dNorm = String(difficulty).toLowerCase();
    items = items.filter((d) => String(d.difficulty).toLowerCase() === dNorm);
  }
  if (search && String(search).trim()) {
    const q = String(search).trim().toLowerCase();
    items = items.filter((d) =>
      `${d.title} ${d.description || ''} ${d.topic} ${d.academy}`.toLowerCase().includes(q)
    );
  }

  return items;
}

async function getFlashcardDeckWithCards(deckCode, userId = null) {
  const db = getDb();
  const [deck] = await db
    .select()
    .from(learningFlashcardDecks)
    .where(
      and(
        eq(learningFlashcardDecks.deckCode, String(deckCode || '').trim()),
        eq(learningFlashcardDecks.status, 'published')
      )
    )
    .limit(1);
  if (!deck) return null;

  const cards = await db
    .select()
    .from(learningFlashcards)
    .where(and(eq(learningFlashcards.deckId, deck.id), eq(learningFlashcards.status, 'published')))
    .orderBy(asc(learningFlashcards.sortOrder));

  let progressMap = new Map();
  if (userId && cards.length > 0) {
    const progRows = await db
      .select()
      .from(userFlashcardProgress)
      .where(
        and(
          eq(userFlashcardProgress.userId, userId),
          inArray(userFlashcardProgress.flashcardId, cards.map((c) => c.id))
        )
      );
    progressMap = new Map(progRows.map((p) => [p.flashcardId, p]));
  }

  return {
    deck,
    cards: cards.map((c) => {
      const p = progressMap.get(c.id);
      return {
        ...c,
        userProgress: p
          ? {
              status: p.status,
              reviewCount: p.reviewCount,
              correctCount: p.correctCount,
              lastReviewedAt: p.lastReviewedAt,
              nextReviewAt: p.nextReviewAt,
            }
          : null,
      };
    }),
  };
}

async function recordFlashcardReview(userId, flashcardId, status) {
  if (!isUuid(flashcardId)) return { badRequest: 'Valid flashcardId is required.' };
  if (!['understood', 'needs_revision'].includes(status)) {
    return { badRequest: 'status must be "understood" or "needs_revision".' };
  }
  const db = getDb();
  const [card] = await db
    .select()
    .from(learningFlashcards)
    .where(and(eq(learningFlashcards.id, flashcardId), eq(learningFlashcards.status, 'published')))
    .limit(1);
  if (!card) return { notFound: true };

  const now = new Date();
  const nextReviewAt =
    status === 'understood'
      ? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      : new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const [existing] = await db
    .select()
    .from(userFlashcardProgress)
    .where(
      and(
        eq(userFlashcardProgress.userId, userId),
        eq(userFlashcardProgress.flashcardId, flashcardId)
      )
    )
    .limit(1);

  const [saved] = existing
    ? await db
        .update(userFlashcardProgress)
        .set({
          status,
          reviewCount: (existing.reviewCount || 0) + 1,
          correctCount: (existing.correctCount || 0) + (status === 'understood' ? 1 : 0),
          lastReviewedAt: now,
          nextReviewAt,
          updatedAt: now,
        })
        .where(eq(userFlashcardProgress.id, existing.id))
        .returning()
    : await db
        .insert(userFlashcardProgress)
        .values({
          userId,
          flashcardId,
          status,
          reviewCount: 1,
          correctCount: status === 'understood' ? 1 : 0,
          lastReviewedAt: now,
          nextReviewAt,
          updatedAt: now,
        })
        .returning();

  await recordLearningActivityEvent(userId, {
    eventType: 'flashcard_reviewed',
    targetType: 'flashcard',
    targetId: flashcardId,
    topic: card.topic,
    durationMinutes: 1,
    metadata: { status, cardCode: card.cardCode },
  });

  return { progress: saved, card };
}

// ===========================================================================
// 4. REVISION CENTER (Weak Topics, Incorrect Answers, Flagged Cards, Completed Lessons)
// ===========================================================================

async function getUserWeakTopicsAndMissedQuestions(userId) {
  const db = getDb();
  const [attempts, quizzes, courses, lessons] = await Promise.all([
    db
      .select()
      .from(learningQuizAttempts)
      .where(eq(learningQuizAttempts.userId, userId))
      .orderBy(desc(learningQuizAttempts.attemptedAt))
      .limit(100),
    db.select().from(learningQuizzes),
    db
      .select({
        id: learningCourses.id,
        courseCode: learningCourses.courseCode,
        title: learningCourses.title,
        academy: learningCourses.academy,
      })
      .from(learningCourses),
    db
      .select({
        id: learningLessons.id,
        lessonCode: learningLessons.lessonCode,
        title: learningLessons.title,
        chapterId: learningLessons.chapterId,
      })
      .from(learningLessons),
  ]);

  const quizById = new Map(quizzes.map((q) => [q.id, q]));
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const lessonByCode = new Map(lessons.map((l) => [l.lessonCode, l]));

  const topicStats = new Map();
  const missedQuestions = [];
  const seenMissedKey = new Set();

  for (const att of attempts) {
    const qRow = quizById.get(att.quizId);
    const course = qRow ? courseById.get(qRow.courseId) : null;
    const tb = att.topicBreakdown && typeof att.topicBreakdown === 'object' ? att.topicBreakdown : {};

    for (const [topic, stats] of Object.entries(tb)) {
      if (!stats || typeof stats !== 'object') continue;
      if (!topicStats.has(topic)) {
        topicStats.set(topic, { topic, correct: 0, total: 0, recommendedLessonCodes: new Set() });
      }
      const bucket = topicStats.get(topic);
      bucket.correct += Number(stats.correct) || 0;
      bucket.total += Number(stats.total) || 0;
      for (const lc of stats.recommendedLessonCodes || []) {
        if (lc) bucket.recommendedLessonCodes.add(lc);
      }
    }

    const snap = Array.isArray(att.feedbackSnapshot) ? att.feedbackSnapshot : [];
    for (const item of snap) {
      if (item && item.correct === false) {
        const key = `${att.quizId}:${item.questionId}`;
        if (!seenMissedKey.has(key)) {
          seenMissedKey.add(key);
          const recLesson = item.recommendedLessonCode ? lessonByCode.get(item.recommendedLessonCode) : null;
          missedQuestions.push({
            attemptId: att.id,
            quizId: att.quizId,
            quizTitle: qRow?.title || 'Course Quiz',
            courseCode: course?.courseCode || null,
            courseTitle: course?.title || null,
            academy: course?.academy || null,
            questionId: item.questionId,
            prompt: item.prompt,
            topic: item.topic || 'general',
            options: Array.isArray(item.options) ? item.options : [],
            selectedOptionIndex: item.selectedOptionIndex ?? null,
            selectedOptionIndices: item.selectedOptionIndices || null,
            correctOptionIndex: item.correctOptionIndex ?? null,
            correctOptionIndices: item.correctOptionIndices || null,
            explanation: item.explanation || '',
            recommendedLessonCode: item.recommendedLessonCode || null,
            recommendedLessonId: recLesson?.id || null,
            recommendedLessonTitle: recLesson?.title || null,
            attemptedAt: att.attemptedAt,
          });
        }
      }
    }
  }

  const topicScores = Array.from(topicStats.values())
    .map((t) => ({
      topic: t.topic,
      correct: t.correct,
      total: t.total,
      pct: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
      recommendedLessonCodes: Array.from(t.recommendedLessonCodes).slice(0, 3),
    }))
    .sort((a, b) => a.pct - b.pct || b.total - a.total);

  const weakTopics = topicScores.filter((t) => t.pct < 75);

  return {
    topicScores,
    weakTopics,
    missedQuestions: missedQuestions.slice(0, 30),
  };
}

async function getRevisionCenterData(userId) {
  const db = getDb();
  const [weakData, flashcardRows, completedRows] = await Promise.all([
    getUserWeakTopicsAndMissedQuestions(userId),
    db
      .select({
        progressId: userFlashcardProgress.id,
        status: userFlashcardProgress.status,
        reviewCount: userFlashcardProgress.reviewCount,
        lastReviewedAt: userFlashcardProgress.lastReviewedAt,
        nextReviewAt: userFlashcardProgress.nextReviewAt,
        id: learningFlashcards.id,
        cardCode: learningFlashcards.cardCode,
        frontQuestion: learningFlashcards.frontQuestion,
        backAnswer: learningFlashcards.backAnswer,
        hint: learningFlashcards.hint,
        topic: learningFlashcards.topic,
        difficulty: learningFlashcards.difficulty,
        lessonCode: learningFlashcards.lessonCode,
        deckCode: learningFlashcardDecks.deckCode,
        deckTitle: learningFlashcardDecks.title,
        academy: learningFlashcardDecks.academy,
      })
      .from(userFlashcardProgress)
      .innerJoin(learningFlashcards, eq(userFlashcardProgress.flashcardId, learningFlashcards.id))
      .innerJoin(learningFlashcardDecks, eq(learningFlashcards.deckId, learningFlashcardDecks.id))
      .where(
        and(
          eq(userFlashcardProgress.userId, userId),
          eq(userFlashcardProgress.status, 'needs_revision')
        )
      )
      .orderBy(desc(userFlashcardProgress.updatedAt)),
    db
      .select({
        lessonId: learningLessons.id,
        lessonCode: learningLessons.lessonCode,
        title: learningLessons.title,
        estimatedMinutes: learningLessons.estimatedMinutes,
        completedAt: userLessonProgress.completedAt,
        courseCode: learningCourses.courseCode,
        courseTitle: learningCourses.title,
        academy: learningCourses.academy,
      })
      .from(userLessonProgress)
      .innerJoin(learningLessons, eq(userLessonProgress.lessonId, learningLessons.id))
      .innerJoin(learningChapters, eq(learningLessons.chapterId, learningChapters.id))
      .innerJoin(learningCourses, eq(learningChapters.courseId, learningCourses.id))
      .where(and(eq(userLessonProgress.userId, userId), eq(userLessonProgress.completed, true)))
      .orderBy(desc(userLessonProgress.completedAt))
      .limit(20),
  ]);

  // Recommend lessons tied to weak topics or revision flashcards
  const lessonCodesNeeded = new Set();
  for (const wt of weakData.weakTopics) {
    for (const lc of wt.recommendedLessonCodes || []) lessonCodesNeeded.add(lc);
  }
  for (const fc of flashcardRows) {
    if (fc.lessonCode) lessonCodesNeeded.add(fc.lessonCode);
  }

  let recommendedLessons = [];
  if (lessonCodesNeeded.size > 0) {
    const lessonRows = await db
      .select({
        lessonId: learningLessons.id,
        lessonCode: learningLessons.lessonCode,
        title: learningLessons.title,
        estimatedMinutes: learningLessons.estimatedMinutes,
        courseCode: learningCourses.courseCode,
        courseTitle: learningCourses.title,
        academy: learningCourses.academy,
      })
      .from(learningLessons)
      .innerJoin(learningChapters, eq(learningLessons.chapterId, learningChapters.id))
      .innerJoin(learningCourses, eq(learningChapters.courseId, learningCourses.id))
      .where(
        and(
          inArray(learningLessons.lessonCode, Array.from(lessonCodesNeeded).slice(0, 12)),
          eq(learningLessons.status, 'published')
        )
      );

    recommendedLessons = lessonRows.map((l) => {
      const wt = weakData.weakTopics.find((w) => (w.recommendedLessonCodes || []).includes(l.lessonCode));
      const fc = flashcardRows.find((f) => f.lessonCode === l.lessonCode);
      return {
        ...l,
        reason: wt
          ? `Quiz accuracy on "${wt.topic}" is ${wt.pct}% (${wt.correct}/${wt.total}).`
          : fc
            ? `Linked to flashcard marked needing revision in "${fc.topic}".`
            : 'Recommended revision lesson.',
      };
    });
  }

  return {
    topicScores: weakData.topicScores,
    weakTopics: weakData.weakTopics,
    missedQuestions: weakData.missedQuestions,
    flashcardsNeedingRevision: flashcardRows,
    completedLessons: completedRows,
    recommendedLessons,
  };
}

// ===========================================================================
// 5. GLOBAL SEARCH (Courses, Lessons, Academies, Flashcard Decks, Ingredients)
// ===========================================================================

async function globalLearningSearch({ q = '', academy = '', difficulty = '', limit = 12 } = {}) {
  const query = String(q || '').trim();
  if (!query) {
    return {
      query: '',
      academies: [],
      courses: [],
      lessons: [],
      flashcardDecks: [],
      ingredients: [],
      totalResults: 0,
    };
  }
  const db = getDb();
  const pattern = `%${query}%`;
  const safeLimit = Math.min(25, Math.max(1, Number(limit) || 12));

  const [acadRows, courseRows, lessonRows, deckRows, ingRows] = await Promise.all([
    db
      .select()
      .from(learningAcademies)
      .where(
        and(
          eq(learningAcademies.status, 'published'),
          or(
            ilike(learningAcademies.title, pattern),
            ilike(learningAcademies.description, pattern),
            ilike(learningAcademies.tagline, pattern)
          )
        )
      )
      .limit(6),
    db
      .select()
      .from(learningCourses)
      .where(
        and(
          eq(learningCourses.status, 'published'),
          ...(academy && academy !== 'all' ? [eq(learningCourses.academy, academy)] : []),
          ...(difficulty && difficulty !== 'all' ? [eq(learningCourses.difficulty, difficulty)] : []),
          or(
            ilike(learningCourses.title, pattern),
            ilike(learningCourses.summary, pattern),
            ilike(learningCourses.overview, pattern),
            ilike(learningCourses.category, pattern),
            sql`${learningCourses.topicTags}::text ILIKE ${pattern}`,
            sql`${learningCourses.glossaryTerms}::text ILIKE ${pattern}`
          )
        )
      )
      .limit(safeLimit),
    db
      .select({
        id: learningLessons.id,
        lessonCode: learningLessons.lessonCode,
        title: learningLessons.title,
        summary: learningLessons.summary,
        estimatedMinutes: learningLessons.estimatedMinutes,
        courseCode: learningCourses.courseCode,
        courseTitle: learningCourses.title,
        academy: learningCourses.academy,
        difficulty: learningCourses.difficulty,
      })
      .from(learningLessons)
      .innerJoin(learningChapters, eq(learningLessons.chapterId, learningChapters.id))
      .innerJoin(learningCourses, eq(learningChapters.courseId, learningCourses.id))
      .where(
        and(
          eq(learningLessons.status, 'published'),
          eq(learningCourses.status, 'published'),
          ...(academy && academy !== 'all' ? [eq(learningCourses.academy, academy)] : []),
          ...(difficulty && difficulty !== 'all' ? [eq(learningCourses.difficulty, difficulty)] : []),
          or(
            ilike(learningLessons.title, pattern),
            ilike(learningLessons.summary, pattern),
            ilike(learningLessons.body, pattern)
          )
        )
      )
      .limit(safeLimit),
    db
      .select()
      .from(learningFlashcardDecks)
      .where(
        and(
          eq(learningFlashcardDecks.status, 'published'),
          ...(academy && academy !== 'all' ? [eq(learningFlashcardDecks.academy, academy)] : []),
          ...(difficulty && difficulty !== 'all' ? [eq(learningFlashcardDecks.difficulty, difficulty)] : []),
          or(
            ilike(learningFlashcardDecks.title, pattern),
            ilike(learningFlashcardDecks.description, pattern),
            ilike(learningFlashcardDecks.topic, pattern)
          )
        )
      )
      .limit(8),
    db
      .select({
        slug: ingredients.slug,
        name: ingredients.name,
        inciName: ingredients.inciName,
        category: ingredients.category,
        functionSummary: ingredients.functionSummary,
        evidenceLevel: ingredients.evidenceLevel,
      })
      .from(ingredients)
      .where(
        and(
          eq(ingredients.status, 'published'),
          or(
            ilike(ingredients.name, pattern),
            ilike(ingredients.inciName, pattern),
            ilike(ingredients.category, pattern),
            ilike(ingredients.functionSummary, pattern),
            sql`${ingredients.aliases}::text ILIKE ${pattern}`
          )
        )
      )
      .limit(8),
  ]);

  return {
    query,
    academies: acadRows,
    courses: courseRows,
    lessons: lessonRows,
    flashcardDecks: deckRows,
    ingredients: ingRows,
    totalResults:
      acadRows.length +
      courseRows.length +
      lessonRows.length +
      deckRows.length +
      ingRows.length,
  };
}

// ===========================================================================
// 6. ADMIN CMS EXTENSIONS (Academies, Paths, Flashcards, Badges, Review Flags, Analytics)
// ===========================================================================

async function adminListAcademies() {
  const db = getDb();
  return db.select().from(learningAcademies).orderBy(asc(learningAcademies.sortOrder));
}

async function adminUpsertAcademy(payload = {}, existingSlug = null) {
  const db = getDb();
  const slug = slugify(existingSlug || payload.slug || payload.title, 40);
  if (!slug) return { badRequest: 'Valid academy slug or title is required.' };
  const title = String(payload.title || '').trim().slice(0, 160);
  if (!title && !existingSlug) return { badRequest: 'Academy title is required.' };
  const now = new Date();

  const [existing] = await db
    .select()
    .from(learningAcademies)
    .where(eq(learningAcademies.slug, slug))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(learningAcademies)
      .set({
        ...(payload.title !== undefined ? { title: String(payload.title).slice(0, 160) } : {}),
        ...(payload.tagline !== undefined ? { tagline: String(payload.tagline).slice(0, 240) } : {}),
        ...(payload.description !== undefined ? { description: String(payload.description).slice(0, 2000) } : {}),
        ...(payload.difficultyRange !== undefined ? { difficultyRange: String(payload.difficultyRange).slice(0, 64) } : {}),
        ...(payload.iconName !== undefined ? { iconName: String(payload.iconName).slice(0, 40) } : {}),
        ...(payload.sortOrder !== undefined ? { sortOrder: Number(payload.sortOrder) || 0 } : {}),
        ...(payload.status !== undefined && ['published', 'draft', 'archived'].includes(payload.status)
          ? { status: payload.status }
          : {}),
        updatedAt: now,
      })
      .where(eq(learningAcademies.id, existing.id))
      .returning();
    return { academy: updated, created: false };
  }

  const [created] = await db
    .insert(learningAcademies)
    .values({
      slug,
      title,
      tagline: String(payload.tagline || '').slice(0, 240),
      description: String(payload.description || '').slice(0, 2000),
      iconName: String(payload.iconName || 'bulb').slice(0, 40),
      accentTone: String(payload.accentTone || 'lavender').slice(0, 32),
      difficultyRange: String(payload.difficultyRange || 'Beginner to Advanced').slice(0, 64),
      sortOrder: Number(payload.sortOrder) || 99,
      status: ['published', 'draft', 'archived'].includes(payload.status) ? payload.status : 'draft',
      metadata: { nonClinical: true },
      updatedAt: now,
    })
    .returning();
  return { academy: created, created: true };
}

async function adminListPaths() {
  const db = getDb();
  return db.select().from(learningPaths).orderBy(asc(learningPaths.sortOrder));
}

async function adminUpsertPath(payload = {}, existingPathCode = null) {
  const db = getDb();
  const pathCode = slugify(existingPathCode || payload.pathCode || payload.title, 76);
  if (!pathCode) return { badRequest: 'Valid pathCode or title is required.' };
  const now = new Date();

  const [existing] = await db
    .select()
    .from(learningPaths)
    .where(eq(learningPaths.pathCode, pathCode))
    .limit(1);

  const courseCodes = Array.isArray(payload.courseCodes)
    ? [...new Set(payload.courseCodes.map((c) => String(c || '').trim()).filter(Boolean))]
    : existing?.courseCodes || [];
  const learningObjectives = Array.isArray(payload.learningObjectives)
    ? payload.learningObjectives.map((x) => String(x || '').trim().slice(0, 300)).filter(Boolean)
    : existing?.learningObjectives || [];
  const prerequisites = Array.isArray(payload.prerequisites)
    ? [...new Set(payload.prerequisites.map((c) => String(c || '').trim()).filter(Boolean))]
    : existing?.prerequisites || [];
  const nextPathCodes = Array.isArray(payload.nextPathCodes)
    ? [...new Set(payload.nextPathCodes.map((c) => String(c || '').trim()).filter(Boolean))]
    : existing?.nextPathCodes || [];
  const domainTags = Array.isArray(payload.domainTags)
    ? payload.domainTags.map((x) => String(x || '').trim().toLowerCase()).filter(Boolean)
    : existing?.domainTags || [];

  if (courseCodes.length > 0) {
    const validCourses = await db
      .select({ courseCode: learningCourses.courseCode })
      .from(learningCourses)
      .where(inArray(learningCourses.courseCode, courseCodes));
    const validCourseSet = new Set(validCourses.map((c) => c.courseCode));
    const invalidCourses = courseCodes.filter((c) => !validCourseSet.has(c));
    if (invalidCourses.length > 0) {
      return { badRequest: `Unknown course code(s) in path: ${invalidCourses.join(', ')}` };
    }
  }
  if (prerequisites.includes(pathCode) || nextPathCodes.includes(pathCode)) {
    return { badRequest: 'A learning path cannot reference itself as a prerequisite or next path.' };
  }
  const refPaths = [...new Set([...prerequisites, ...nextPathCodes])];
  if (refPaths.length > 0) {
    const validPaths = await db
      .select({ pathCode: learningPaths.pathCode })
      .from(learningPaths)
      .where(inArray(learningPaths.pathCode, refPaths));
    const validPathSet = new Set(validPaths.map((p) => p.pathCode));
    const invalidPaths = refPaths.filter((p) => !validPathSet.has(p));
    if (invalidPaths.length > 0) {
      return { badRequest: `Unknown path reference(s): ${invalidPaths.join(', ')}` };
    }
  }

  if (existing) {
    const [updated] = await db
      .update(learningPaths)
      .set({
        ...(payload.title !== undefined ? { title: String(payload.title).slice(0, 200) } : {}),
        ...(payload.summary !== undefined ? { summary: String(payload.summary).slice(0, 2000) } : {}),
        ...(payload.targetAudience !== undefined ? { targetAudience: String(payload.targetAudience).slice(0, 160) } : {}),
        ...(payload.difficulty !== undefined && VALID_LEVELS.has(payload.difficulty)
          ? { difficulty: payload.difficulty }
          : {}),
        ...(payload.estimatedMinutes !== undefined
          ? { estimatedMinutes: Math.max(10, Number(payload.estimatedMinutes) || 60) }
          : {}),
        ...(payload.completionCriteria !== undefined
          ? { completionCriteria: String(payload.completionCriteria).slice(0, 600) }
          : {}),
        ...(payload.status !== undefined && ['published', 'draft', 'archived'].includes(payload.status)
          ? { status: payload.status }
          : {}),
        courseCodes,
        learningObjectives,
        prerequisites,
        nextPathCodes,
        domainTags,
        updatedAt: now,
      })
      .where(eq(learningPaths.id, existing.id))
      .returning();
    return { path: updated, created: false };
  }

  if (!payload.title) return { badRequest: 'Path title is required.' };
  const [created] = await db
    .insert(learningPaths)
    .values({
      pathCode,
      title: String(payload.title).slice(0, 200),
      summary: String(payload.summary || '').slice(0, 2000),
      targetAudience: String(payload.targetAudience || '').slice(0, 160),
      difficulty: VALID_LEVELS.has(payload.difficulty) ? payload.difficulty : 'beginner',
      estimatedMinutes: Math.max(10, Number(payload.estimatedMinutes) || 90),
      courseCodes,
      learningObjectives,
      prerequisites,
      completionCriteria: String(payload.completionCriteria || 'Complete all courses and quizzes in this track.').slice(0, 600),
      nextPathCodes,
      domainTags,
      sortOrder: Number(payload.sortOrder) || 99,
      status: ['published', 'draft', 'archived'].includes(payload.status) ? payload.status : 'draft',
      metadata: { nonClinical: true },
      updatedAt: now,
    })
    .returning();
  return { path: created, created: true };
}

async function adminListFlashcardDecks() {
  const db = getDb();
  const [decks, cards] = await Promise.all([
    db.select().from(learningFlashcardDecks).orderBy(asc(learningFlashcardDecks.sortOrder)),
    db.select().from(learningFlashcards).orderBy(asc(learningFlashcards.sortOrder)),
  ]);
  return decks.map((d) => ({
    ...d,
    cards: cards.filter((c) => c.deckId === d.id),
  }));
}

async function adminUpsertFlashcardDeck(payload = {}, existingDeckCode = null) {
  const db = getDb();
  const deckCode = slugify(existingDeckCode || payload.deckCode || payload.title, 76);
  if (!deckCode) return { badRequest: 'Valid deckCode or title is required.' };
  const now = new Date();

  const [existing] = await db
    .select()
    .from(learningFlashcardDecks)
    .where(eq(learningFlashcardDecks.deckCode, deckCode))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(learningFlashcardDecks)
      .set({
        ...(payload.title !== undefined ? { title: String(payload.title).slice(0, 200) } : {}),
        ...(payload.description !== undefined ? { description: String(payload.description).slice(0, 1000) } : {}),
        ...(payload.academy !== undefined ? { academy: String(payload.academy).slice(0, 40) } : {}),
        ...(payload.topic !== undefined ? { topic: String(payload.topic).slice(0, 80) } : {}),
        ...(payload.difficulty !== undefined && VALID_LEVELS.has(payload.difficulty)
          ? { difficulty: payload.difficulty }
          : {}),
        ...(payload.courseCode !== undefined ? { courseCode: payload.courseCode ? String(payload.courseCode).slice(0, 80) : null } : {}),
        ...(payload.status !== undefined && ['published', 'draft', 'archived'].includes(payload.status)
          ? { status: payload.status }
          : {}),
        updatedAt: now,
      })
      .where(eq(learningFlashcardDecks.id, existing.id))
      .returning();
    return { deck: updated, created: false };
  }

  if (!payload.title) return { badRequest: 'Deck title is required.' };
  const [created] = await db
    .insert(learningFlashcardDecks)
    .values({
      deckCode,
      title: String(payload.title).slice(0, 200),
      description: String(payload.description || '').slice(0, 1000),
      academy: String(payload.academy || 'skincare').slice(0, 40),
      topic: String(payload.topic || 'general').slice(0, 80),
      difficulty: VALID_LEVELS.has(payload.difficulty) ? payload.difficulty : 'beginner',
      courseCode: payload.courseCode ? String(payload.courseCode).slice(0, 80) : null,
      sortOrder: Number(payload.sortOrder) || 99,
      status: ['published', 'draft', 'archived'].includes(payload.status) ? payload.status : 'published',
      updatedAt: now,
    })
    .returning();
  return { deck: created, created: true };
}

async function adminUpsertFlashcard(deckIdOrCode, payload = {}, existingCardCode = null) {
  const db = getDb();
  const [deck] = await db
    .select()
    .from(learningFlashcardDecks)
    .where(
      isUuid(deckIdOrCode)
        ? eq(learningFlashcardDecks.id, deckIdOrCode)
        : eq(learningFlashcardDecks.deckCode, String(deckIdOrCode || '').trim())
    )
    .limit(1);
  if (!deck) return { notFound: true };

  const now = new Date();
  if (existingCardCode) {
    const [existing] = await db
      .select()
      .from(learningFlashcards)
      .where(eq(learningFlashcards.cardCode, existingCardCode))
      .limit(1);
    if (!existing) return { notFound: true };
    let targetDeckId = existing.deckId;
    if (payload.targetDeckCode && String(payload.targetDeckCode).trim() !== deck.deckCode) {
      const [targetDeck] = await db
        .select()
        .from(learningFlashcardDecks)
        .where(eq(learningFlashcardDecks.deckCode, String(payload.targetDeckCode).trim()))
        .limit(1);
      if (!targetDeck) return { badRequest: 'Target flashcard deck not found.' };
      targetDeckId = targetDeck.id;
    }
    const [updated] = await db
      .update(learningFlashcards)
      .set({
        deckId: targetDeckId,
        ...(payload.frontQuestion !== undefined ? { frontQuestion: String(payload.frontQuestion).slice(0, 800) } : {}),
        ...(payload.backAnswer !== undefined ? { backAnswer: String(payload.backAnswer).slice(0, 1500) } : {}),
        ...(payload.hint !== undefined ? { hint: payload.hint ? String(payload.hint).slice(0, 300) : null } : {}),
        ...(payload.topic !== undefined ? { topic: String(payload.topic).slice(0, 80) } : {}),
        ...(payload.difficulty !== undefined && VALID_LEVELS.has(payload.difficulty)
          ? { difficulty: payload.difficulty }
          : {}),
        ...(payload.sortOrder !== undefined ? { sortOrder: Number(payload.sortOrder) || 0 } : {}),
        ...(payload.status !== undefined && ['published', 'draft', 'archived'].includes(payload.status)
          ? { status: payload.status }
          : {}),
        updatedAt: now,
      })
      .where(eq(learningFlashcards.id, existing.id))
      .returning();
    return { card: updated, created: false };
  }

  const frontQuestion = String(payload.frontQuestion || '').trim().slice(0, 800);
  const backAnswer = String(payload.backAnswer || '').trim().slice(0, 1500);
  if (!frontQuestion || !backAnswer) {
    return { badRequest: 'frontQuestion and backAnswer are required.' };
  }
  const cardCode = slugify(payload.cardCode || `${deck.deckCode}-${Date.now()}`, 76);
  const [created] = await db
    .insert(learningFlashcards)
    .values({
      cardCode,
      deckId: deck.id,
      frontQuestion,
      backAnswer,
      hint: payload.hint ? String(payload.hint).slice(0, 300) : null,
      topic: String(payload.topic || deck.topic).slice(0, 80),
      difficulty: VALID_LEVELS.has(payload.difficulty) ? payload.difficulty : deck.difficulty,
      lessonCode: payload.lessonCode ? String(payload.lessonCode).slice(0, 80) : null,
      sortOrder: Number(payload.sortOrder) || 99,
      status: ['published', 'draft', 'archived'].includes(payload.status) ? payload.status : 'published',
      updatedAt: now,
    })
    .returning();
  return { card: created, created: true };
}

async function adminReorderFlashcards(deckCode, orderedCardCodes = []) {
  const db = getDb();
  const [deck] = await db
    .select()
    .from(learningFlashcardDecks)
    .where(eq(learningFlashcardDecks.deckCode, String(deckCode || '').trim()))
    .limit(1);
  if (!deck) return { notFound: true };
  for (let i = 0; i < orderedCardCodes.length; i += 1) {
    const code = String(orderedCardCodes[i] || '').trim();
    if (!code) continue;
    await db
      .update(learningFlashcards)
      .set({ sortOrder: i + 1, updatedAt: new Date() })
      .where(and(eq(learningFlashcards.deckId, deck.id), eq(learningFlashcards.cardCode, code)));
  }
  const cards = await db
    .select()
    .from(learningFlashcards)
    .where(eq(learningFlashcards.deckId, deck.id))
    .orderBy(asc(learningFlashcards.sortOrder));
  return { deck, cards };
}

async function adminListBadgeDefinitions() {
  const db = getDb();
  const [defs, awardCounts] = await Promise.all([
    db.select().from(learningBadgeDefinitions).orderBy(asc(learningBadgeDefinitions.sortOrder)),
    db
      .select({
        badgeCode: userLearningBadges.badgeCode,
        earnedCount: sql`count(*)::int`,
      })
      .from(userLearningBadges)
      .groupBy(userLearningBadges.badgeCode),
  ]);
  const countMap = new Map(awardCounts.map((a) => [a.badgeCode, Number(a.earnedCount) || 0]));
  return defs.map((d) => ({ ...d, earnedCount: countMap.get(d.badgeCode) || 0 }));
}

async function adminUpsertBadgeDefinition(payload = {}, existingBadgeCode = null) {
  const db = getDb();
  const badgeCode = slugify(existingBadgeCode || payload.badgeCode || payload.title, 76);
  if (!badgeCode) return { badRequest: 'Valid badgeCode or title is required.' };
  if (
    /certificate|credential|license|certified|diploma/i.test(
      `${payload.title || ''} ${payload.description || ''} ${payload.criteriaText || ''}`
    )
  ) {
    return {
      badRequest: 'Achievement badges represent learning milestones only — never certificates or professional qualifications.',
    };
  }
  if (payload.ruleType !== undefined && !VALID_RULE_TYPES.has(payload.ruleType)) {
    return { badRequest: `Unsupported badge ruleType: ${payload.ruleType}` };
  }
  const now = new Date();
  const [existing] = await db
    .select()
    .from(learningBadgeDefinitions)
    .where(eq(learningBadgeDefinitions.badgeCode, badgeCode))
    .limit(1);

  if (existing) {
    const [updated] = await db
      .update(learningBadgeDefinitions)
      .set({
        ...(payload.title !== undefined ? { title: String(payload.title).slice(0, 160) } : {}),
        ...(payload.description !== undefined ? { description: String(payload.description).slice(0, 600) } : {}),
        ...(payload.criteriaText !== undefined ? { criteriaText: String(payload.criteriaText).slice(0, 300) } : {}),
        ...(payload.category !== undefined ? { category: String(payload.category).slice(0, 48) } : {}),
        ...(payload.iconName !== undefined ? { iconName: String(payload.iconName).slice(0, 40) } : {}),
        ...(payload.ruleType !== undefined && VALID_RULE_TYPES.has(payload.ruleType)
          ? { ruleType: payload.ruleType }
          : {}),
        ...(payload.threshold !== undefined ? { threshold: Math.max(1, Number(payload.threshold) || 1) } : {}),
        ...(payload.ruleMeta && typeof payload.ruleMeta === 'object' ? { ruleMeta: payload.ruleMeta } : {}),
        ...(payload.status !== undefined && ['active', 'archived'].includes(payload.status)
          ? { status: payload.status }
          : {}),
        updatedAt: now,
      })
      .where(eq(learningBadgeDefinitions.id, existing.id))
      .returning();
    return { badge: updated, created: false };
  }

  if (!payload.title || !payload.description || !payload.criteriaText || !VALID_RULE_TYPES.has(payload.ruleType)) {
    return {
      badRequest: 'title, description, criteriaText, and a supported ruleType are required.',
    };
  }
  const [created] = await db
    .insert(learningBadgeDefinitions)
    .values({
      badgeCode,
      title: String(payload.title).slice(0, 160),
      description: String(payload.description).slice(0, 600),
      criteriaText: String(payload.criteriaText).slice(0, 300),
      category: String(payload.category || 'milestone').slice(0, 48),
      iconName: String(payload.iconName || 'award').slice(0, 40),
      accentTone: String(payload.accentTone || 'purple').slice(0, 32),
      ruleType: payload.ruleType,
      threshold: Math.max(1, Number(payload.threshold) || 1),
      ruleMeta: payload.ruleMeta && typeof payload.ruleMeta === 'object' ? payload.ruleMeta : {},
      sortOrder: Number(payload.sortOrder) || 99,
      status: ['active', 'archived'].includes(payload.status) ? payload.status : 'active',
      updatedAt: now,
    })
    .returning();
  return { badge: created, created: true };
}

async function adminFlagCourseReview(courseIdOrCode, { needsReview = false, reviewNote = '' } = {}) {
  const db = getDb();
  const key = String(courseIdOrCode || '').trim();
  const cond = isUuid(key) ? eq(learningCourses.id, key) : eq(learningCourses.courseCode, key);
  const [existing] = await db.select().from(learningCourses).where(cond).limit(1);
  if (!existing) return { notFound: true };
  const [updated] = await db
    .update(learningCourses)
    .set({
      needsReview: Boolean(needsReview),
      reviewNote: reviewNote ? String(reviewNote).slice(0, 600) : null,
      lastReviewedAt: !needsReview ? new Date() : existing.lastReviewedAt,
      updatedAt: new Date(),
    })
    .where(eq(learningCourses.id, existing.id))
    .returning();
  return { course: updated };
}

async function adminGetLearningAnalytics() {
  const db = getDb();
  const [
    courses,
    lessons,
    quizzes,
    attempts,
    lessonProgress,
    courseProgress,
    badgesAwarded,
    flashcardReviews,
    notesCountRows,
    bookmarksCountRows,
  ] = await Promise.all([
    db.select().from(learningCourses),
    db
      .select({
        id: learningLessons.id,
        lessonCode: learningLessons.lessonCode,
        title: learningLessons.title,
        chapterId: learningLessons.chapterId,
        status: learningLessons.status,
      })
      .from(learningLessons),
    db.select().from(learningQuizzes),
    db.select().from(learningQuizAttempts),
    db.select().from(userLessonProgress),
    db.select().from(userCourseProgress),
    db.select({ count: sql`count(*)::int` }).from(userLearningBadges),
    db.select({ total: sql`coalesce(sum(${userFlashcardProgress.reviewCount}), 0)::int` }).from(userFlashcardProgress),
    db.select({ count: sql`count(*)::int` }).from(userLessonNotes),
    db.select({ count: sql`count(*)::int` }).from(learningBookmarks),
  ]);

  const learnerIds = new Set();
  for (const r of courseProgress) learnerIds.add(r.userId);
  for (const r of lessonProgress) learnerIds.add(r.userId);
  for (const r of attempts) learnerIds.add(r.userId);

  const courseById = new Map(courses.map((c) => [c.id, c]));
  const lessonById = new Map(lessons.map((l) => [l.id, l]));
  const quizById = new Map(quizzes.map((q) => [q.id, q]));

  // Popular courses (by started + completed learner counts)
  const courseStats = new Map();
  for (const cp of courseProgress) {
    if (!courseStats.has(cp.courseId)) {
      const c = courseById.get(cp.courseId);
      if (!c) continue;
      courseStats.set(cp.courseId, {
        courseCode: c.courseCode,
        title: c.title,
        academy: c.academy,
        startedCount: 0,
        completedCount: 0,
      });
    }
    const st = courseStats.get(cp.courseId);
    st.startedCount += 1;
    if (cp.completedAt) st.completedCount += 1;
  }
  const popularCourses = Array.from(courseStats.values())
    .sort((a, b) => b.startedCount - a.startedCount || b.completedCount - a.completedCount)
    .slice(0, 10);

  // Popular lessons (by completion count)
  const lessonCompletions = new Map();
  for (const lp of lessonProgress) {
    if (!lp.completed) continue;
    lessonCompletions.set(lp.lessonId, (lessonCompletions.get(lp.lessonId) || 0) + 1);
  }
  const popularLessons = Array.from(lessonCompletions.entries())
    .map(([id, completions]) => {
      const l = lessonById.get(id);
      if (!l) return null;
      return { lessonCode: l.lessonCode, title: l.title, completions };
    })
    .filter(Boolean)
    .sort((a, b) => b.completions - a.completions)
    .slice(0, 10);

  // Quiz performance & difficult topics
  const quizStats = new Map();
  const topicAgg = new Map();
  for (const att of attempts) {
    const q = quizById.get(att.quizId);
    if (q) {
      if (!quizStats.has(att.quizId)) {
        quizStats.set(att.quizId, {
          quizCode: q.quizCode,
          title: q.title,
          attempts: 0,
          passed: 0,
          scoreSum: 0,
        });
      }
      const qs = quizStats.get(att.quizId);
      qs.attempts += 1;
      qs.scoreSum += Number(att.scorePct) || 0;
      if (att.passed) qs.passed += 1;
    }

    const tb = att.topicBreakdown && typeof att.topicBreakdown === 'object' ? att.topicBreakdown : {};
    for (const [topic, s] of Object.entries(tb)) {
      if (!topicAgg.has(topic)) topicAgg.set(topic, { topic, correct: 0, total: 0 });
      topicAgg.get(topic).correct += Number(s.correct) || 0;
      topicAgg.get(topic).total += Number(s.total) || 0;
    }
  }

  const difficultTopics = Array.from(topicAgg.values())
    .map((t) => ({
      topic: t.topic,
      correct: t.correct,
      total: t.total,
      accuracyPct: t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracyPct - b.accuracyPct || b.total - a.total)
    .slice(0, 10);

  const quizPerformance = Array.from(quizStats.values())
    .map((q) => ({
      ...q,
      avgScorePct: q.attempts > 0 ? Math.round(q.scoreSum / q.attempts) : 0,
      passRatePct: q.attempts > 0 ? Math.round((q.passed / q.attempts) * 100) : 0,
    }))
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 12);

  // Content needing review or missing metadata
  const coursesNeedingReview = courses
    .filter((c) => c.needsReview || c.status === 'review_needed' || c.status === 'draft')
    .map((c) => ({
      courseCode: c.courseCode,
      title: c.title,
      academy: c.academy,
      status: c.status,
      needsReview: Boolean(c.needsReview),
      reviewNote: c.reviewNote || null,
      updatedAt: c.updatedAt,
    }))
    .slice(0, 20);

  return {
    totals: {
      activeLearners: learnerIds.size,
      coursesPublished: courses.filter((c) => c.status === 'published').length,
      coursesDraft: courses.filter((c) => c.status === 'draft').length,
      coursesArchived: courses.filter((c) => c.status === 'archived').length,
      lessonsPublished: lessons.filter((l) => l.status === 'published').length,
      totalLessonCompletions: lessonProgress.filter((l) => l.completed).length,
      totalCourseCompletions: courseProgress.filter((c) => Boolean(c.completedAt)).length,
      totalQuizAttempts: attempts.length,
      avgQuizScorePct:
        attempts.length > 0
          ? Math.round(attempts.reduce((s, a) => s + (Number(a.scorePct) || 0), 0) / attempts.length)
          : null,
      badgesAwarded: Number(badgesAwarded[0]?.count) || 0,
      flashcardReviews: Number(flashcardReviews[0]?.total) || 0,
      notesCount: Number(notesCountRows[0]?.count) || 0,
      bookmarksCount: Number(bookmarksCountRows[0]?.count) || 0,
    },
    popularCourses,
    popularLessons,
    quizPerformance,
    difficultTopics,
    coursesNeedingReview,
    privacyNote:
      'All analytics are aggregate counts derived strictly from real database records with no individual learner identities exposed.',
  };
}

module.exports = {
  getUserLearningProfile,
  upsertUserLearningProfile,
  recordLearningActivityEvent,
  listUserRecentlyViewedLessons,
  listFlashcardDecks,
  getFlashcardDeckWithCards,
  recordFlashcardReview,
  getUserWeakTopicsAndMissedQuestions,
  getRevisionCenterData,
  globalLearningSearch,
  adminListAcademies,
  adminUpsertAcademy,
  adminListPaths,
  adminUpsertPath,
  adminListFlashcardDecks,
  adminUpsertFlashcardDeck,
  adminUpsertFlashcard,
  adminReorderFlashcards,
  adminListBadgeDefinitions,
  adminUpsertBadgeDefinition,
  adminFlagCourseReview,
  adminGetLearningAnalytics,
};
