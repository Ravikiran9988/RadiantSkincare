const express = require('express');
const { eq, and, asc, desc } = require('drizzle-orm');
const { getDb } = require('../db/pool');
const {
  learningCourses,
  learningChapters,
  learningLessons,
  learningQuizzes,
  learningQuizAttempts,
  userLessonProgress,
} = require('../db/schema');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

const ALLOWED_ACADEMIES = new Set(['skincare', 'haircare', 'ingredients', 'products']);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sanitizeQuizForClient(quiz) {
  const safeQuestions = Array.isArray(quiz.questions)
    ? quiz.questions.map((q) => ({
        id: q.id,
        prompt: q.prompt,
        options: Array.isArray(q.options) ? q.options : [],
      }))
    : [];
  return {
    id: quiz.id,
    courseId: quiz.courseId,
    lessonId: quiz.lessonId,
    title: quiz.title,
    passingScorePct: quiz.passingScorePct,
    questions: safeQuestions,
  };
}

// GET /api/learning/courses (public)
router.get('/courses', async (req, res) => {
  const academy = String(req.query.academy || '').trim().toLowerCase();
  if (academy && !ALLOWED_ACADEMIES.has(academy)) {
    return res.status(400).json({ message: 'Invalid academy filter' });
  }
  try {
    const db = getDb();
    const whereClause = academy
      ? and(eq(learningCourses.status, 'published'), eq(learningCourses.academy, academy))
      : eq(learningCourses.status, 'published');
    const items = await db
      .select({
        id: learningCourses.id,
        courseCode: learningCourses.courseCode,
        academy: learningCourses.academy,
        title: learningCourses.title,
        summary: learningCourses.summary,
        difficulty: learningCourses.difficulty,
        sortOrder: learningCourses.sortOrder,
        publishedAt: learningCourses.publishedAt,
      })
      .from(learningCourses)
      .where(whereClause)
      .orderBy(asc(learningCourses.sortOrder), asc(learningCourses.title));
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/learning/courses failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load courses' });
  }
});

// GET /api/learning/courses/:courseCode (public; strips quiz answers)
router.get('/courses/:courseCode', async (req, res) => {
  const courseCode = String(req.params.courseCode || '').trim().toLowerCase();
  if (!/^[a-z0-9-]{2,80}$/.test(courseCode)) {
    return res.status(400).json({ message: 'Invalid courseCode' });
  }
  try {
    const db = getDb();
    const [course] = await db
      .select()
      .from(learningCourses)
      .where(and(eq(learningCourses.courseCode, courseCode), eq(learningCourses.status, 'published')))
      .limit(1);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const chapters = await db
      .select()
      .from(learningChapters)
      .where(eq(learningChapters.courseId, course.id))
      .orderBy(asc(learningChapters.sortOrder));

    const chaptersWithLessons = [];
    for (const ch of chapters) {
      const lessons = await db
        .select({
          id: learningLessons.id,
          lessonCode: learningLessons.lessonCode,
          title: learningLessons.title,
          contentType: learningLessons.contentType,
          body: learningLessons.body,
          estimatedMinutes: learningLessons.estimatedMinutes,
          sortOrder: learningLessons.sortOrder,
        })
        .from(learningLessons)
        .where(and(eq(learningLessons.chapterId, ch.id), eq(learningLessons.status, 'published')))
        .orderBy(asc(learningLessons.sortOrder));
      chaptersWithLessons.push({
        id: ch.id,
        title: ch.title,
        summary: ch.summary,
        sortOrder: ch.sortOrder,
        lessons,
      });
    }

    const quizzesRaw = await db
      .select()
      .from(learningQuizzes)
      .where(eq(learningQuizzes.courseId, course.id));

    return res.json({
      success: true,
      course: {
        id: course.id,
        courseCode: course.courseCode,
        academy: course.academy,
        title: course.title,
        summary: course.summary,
        difficulty: course.difficulty,
        publishedAt: course.publishedAt,
      },
      chapters: chaptersWithLessons,
      quizzes: quizzesRaw.map(sanitizeQuizForClient),
    });
  } catch (err) {
    logger.error('GET /api/learning/courses/:code failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load course details' });
  }
});

// GET /api/learning/progress (verified user)
router.get('/progress', auth, async (req, res) => {
  try {
    const db = getDb();
    const lessons = await db
      .select({
        lessonId: userLessonProgress.lessonId,
        completedAt: userLessonProgress.completedAt,
      })
      .from(userLessonProgress)
      .where(eq(userLessonProgress.userId, req.user.id));

    const attempts = await db
      .select({
        id: learningQuizAttempts.id,
        quizId: learningQuizAttempts.quizId,
        scorePct: learningQuizAttempts.scorePct,
        passed: learningQuizAttempts.passed,
        attemptedAt: learningQuizAttempts.attemptedAt,
      })
      .from(learningQuizAttempts)
      .where(eq(learningQuizAttempts.userId, req.user.id))
      .orderBy(desc(learningQuizAttempts.attemptedAt))
      .limit(50);

    return res.json({
      success: true,
      completedLessonIds: lessons.filter((l) => Boolean(l.completedAt)).map((l) => l.lessonId),
      attempts,
    });
  } catch (err) {
    logger.error('GET /api/learning/progress failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load learning progress' });
  }
});

// POST /api/learning/lessons/:id/complete (verified user)
router.post('/lessons/:id/complete', auth, async (req, res) => {
  const lessonId = String(req.params.id || '').trim();
  if (!UUID_RE.test(lessonId)) {
    return res.status(400).json({ message: 'Invalid lesson id' });
  }
  try {
    const db = getDb();
    const [lesson] = await db
      .select({ id: learningLessons.id })
      .from(learningLessons)
      .where(and(eq(learningLessons.id, lessonId), eq(learningLessons.status, 'published')))
      .limit(1);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    const existing = await db
      .select({ id: userLessonProgress.id })
      .from(userLessonProgress)
      .where(and(eq(userLessonProgress.userId, req.user.id), eq(userLessonProgress.lessonId, lessonId)))
      .limit(1);

    const now = new Date();
    if (existing[0]) {
      await db
        .update(userLessonProgress)
        .set({ completedAt: now, lastViewedAt: now })
        .where(eq(userLessonProgress.id, existing[0].id));
    } else {
      await db.insert(userLessonProgress).values({
        userId: req.user.id,
        lessonId,
        completedAt: now,
        lastViewedAt: now,
      });
    }

    return res.json({ success: true, lessonId, completedAt: now.toISOString() });
  } catch (err) {
    logger.error('POST /api/learning/lessons/:id/complete failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to record lesson completion' });
  }
});

// POST /api/learning/quizzes/:id/attempt (verified user; graded strictly server-side)
router.post('/quizzes/:id/attempt', auth, async (req, res) => {
  const quizId = String(req.params.id || '').trim();
  if (!UUID_RE.test(quizId)) {
    return res.status(400).json({ message: 'Invalid quiz id' });
  }
  const submitted = req.body?.answers;
  if (!submitted || typeof submitted !== 'object') {
    return res.status(400).json({ message: 'answers object is required' });
  }

  try {
    const db = getDb();
    const [quiz] = await db
      .select()
      .from(learningQuizzes)
      .where(eq(learningQuizzes.id, quizId))
      .limit(1);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
    if (questions.length === 0) {
      return res.status(400).json({ message: 'Quiz has no questions configured' });
    }

    let correctCount = 0;
    const feedback = questions.map((q) => {
      const selected = submitted[q.id];
      const isCorrect =
        typeof selected === 'number' && Number.isInteger(selected) && selected === q.correctOptionIndex;
      if (isCorrect) correctCount += 1;
      return {
        questionId: q.id,
        correct: isCorrect,
        explanation: q.explanation || '',
      };
    });

    const scorePct = Math.round((correctCount / questions.length) * 100);
    const passed = scorePct >= (quiz.passingScorePct || 70);

    const [attempt] = await db
      .insert(learningQuizAttempts)
      .values({
        userId: req.user.id,
        quizId,
        scorePct,
        passed,
        answers: Object.entries(submitted).map(([questionId, optionIndex]) => ({
          questionId,
          optionIndex,
        })),
      })
      .returning({
        id: learningQuizAttempts.id,
        scorePct: learningQuizAttempts.scorePct,
        passed: learningQuizAttempts.passed,
        attemptedAt: learningQuizAttempts.attemptedAt,
      });

    return res.status(201).json({
      success: true,
      attempt,
      passingScorePct: quiz.passingScorePct || 70,
      feedback,
    });
  } catch (err) {
    logger.error('POST /api/learning/quizzes/:id/attempt failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to submit quiz attempt' });
  }
});

module.exports = router;
