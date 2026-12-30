const express = require('express');
const rateLimit = require('express-rate-limit');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const {
  isUuid,
  sanitizeQuizForPublic,
  getLearningOverview,
  queryCatalogCourses,
  listPublishedQuizzes,
  getCourseDetailByCode,
  getPublishedQuizById,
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
} = require('../db/repositories/learningRepository');

const router = express.Router();

const writeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
});

// ===========================================================================
// PUBLIC LEARNING DISCOVERY & CURRICULUM ROUTES
// ===========================================================================

router.get('/overview', async (_req, res) => {
  try {
    const overview = await getLearningOverview();
    return res.json({ success: true, ...overview });
  } catch (err) {
    logger.error('GET /api/learning/overview failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load Learning Hub overview.' });
  }
});

router.get('/academies', async (_req, res) => {
  try {
    const overview = await getLearningOverview();
    return res.json({ success: true, items: overview.academies, totals: overview.totals });
  } catch (err) {
    logger.error('GET /api/learning/academies failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load academies.' });
  }
});

router.get('/paths', async (_req, res) => {
  try {
    const overview = await getLearningOverview();
    return res.json({ success: true, items: overview.paths, totals: overview.totals });
  } catch (err) {
    logger.error('GET /api/learning/paths failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load learning paths.' });
  }
});

router.get('/courses', async (req, res) => {
  try {
    const result = await queryCatalogCourses({
      academy: req.query.academy || '',
      search: req.query.search || req.query.q || '',
      difficulty: req.query.difficulty || '',
      topic: req.query.topic || '',
      maxMinutes: req.query.maxMinutes || null,
      featured: req.query.featured === 'true',
      sort: req.query.sort || 'curriculum',
      page: req.query.page || 1,
      limit: req.query.limit || 24,
    });

    return res.json({
      success: true,
      courses: result.items,
      items: result.items,
      pagination: result.pagination,
      facets: result.facets,
      totals: result.totals,
    });
  } catch (err) {
    logger.error('GET /api/learning/courses failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load learning courses.' });
  }
});

router.get('/courses/:courseCode', async (req, res) => {
  try {
    const detail = await getCourseDetailByCode(req.params.courseCode, {
      includeUnpublished: false,
    });
    if (!detail) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    return res.json({
      success: true,
      course: detail.course,
      chapters: detail.chapters,
      quiz: detail.quiz,
      quizzes: detail.quiz ? [detail.quiz] : [],
      relatedCourses: detail.relatedCourses,
    });
  } catch (err) {
    logger.error('GET /api/learning/courses/:courseCode failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load course detail.' });
  }
});

router.get('/quizzes', async (req, res) => {
  try {
    const result = await listPublishedQuizzes({
      academy: req.query.academy || '',
      difficulty: req.query.difficulty || '',
      search: req.query.search || '',
      page: req.query.page || 1,
      limit: req.query.limit || 18,
    });
    return res.json({ success: true, items: result.items, pagination: result.pagination });
  } catch (err) {
    logger.error('GET /api/learning/quizzes failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load knowledge checks.' });
  }
});

router.get('/quizzes/:quizId', async (req, res) => {
  try {
    if (!isUuid(req.params.quizId)) {
      return res.status(400).json({ message: 'Invalid quiz identifier.' });
    }
    const quizRow = await getPublishedQuizById(req.params.quizId);
    if (!quizRow) return res.status(404).json({ message: 'Quiz not found.' });
    return res.json({
      success: true,
      quiz: sanitizeQuizForPublic(quizRow, { randomize: quizRow.randomizeOrder }),
    });
  } catch (err) {
    logger.error('GET /api/learning/quizzes/:quizId failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load quiz.' });
  }
});

// ===========================================================================
// AUTHENTICATED USER LEARNING WORKSPACE ROUTES (Strict auth + req.user.id)
// ===========================================================================

router.get('/progress', auth, async (req, res) => {
  try {
    const dashboard = await getUserLearningDashboard(req.user.id);
    return res.json({
      success: true,
      ...dashboard,
    });
  } catch (err) {
    logger.error('GET /api/learning/progress failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load learning progress.' });
  }
});

router.post('/courses/:courseCode/visit', auth, writeLimiter, async (req, res) => {
  try {
    const lessonId = req.body?.lessonId || null;
    const progress = await recordCourseVisit(req.user.id, req.params.courseCode, lessonId);
    if (!progress) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    return res.json({ success: true, courseProgress: progress });
  } catch (err) {
    logger.error('POST /api/learning/courses/:courseCode/visit failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to record course visit.' });
  }
});

router.post('/lessons/:id/complete', auth, writeLimiter, async (req, res) => {
  try {
    const lessonId = String(req.params.id || '').trim();
    if (!isUuid(lessonId)) {
      return res.status(400).json({ message: 'Invalid lesson identifier.' });
    }
    const result = await completeLessonAndSyncCourse(req.user.id, lessonId);
    if (result.notFound) {
      return res.status(404).json({ message: 'Lesson not found.' });
    }
    return res.json({
      success: true,
      progress: result.progress,
      courseProgress: result.courseProgress,
    });
  } catch (err) {
    logger.error('POST /api/learning/lessons/:id/complete failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to mark lesson complete.' });
  }
});

router.post('/quizzes/:id/attempt', auth, writeLimiter, async (req, res) => {
  try {
    const quizId = String(req.params.id || '').trim();
    if (!isUuid(quizId)) {
      return res.status(400).json({ message: 'Invalid quiz identifier.' });
    }
    const answers = req.body?.answers;
    if (!answers || (typeof answers !== 'object' && !Array.isArray(answers))) {
      return res.status(400).json({ message: 'answers array or map is required.' });
    }

    const result = await gradeAndRecordQuizAttempt(req.user.id, quizId, answers);
    if (result.notFound) return res.status(404).json({ message: 'Quiz not found.' });
    if (result.badRequest) return res.status(400).json({ message: result.badRequest });

    return res.status(201).json({
      success: true,
      attempt: result.attempt,
      scorePct: result.scorePct,
      passed: result.passed,
      correctCount: result.correctCount,
      totalCount: result.totalCount,
      passingScorePct: result.passingScorePct,
      feedback: result.feedback,
      courseProgress: result.courseProgress,
    });
  } catch (err) {
    logger.error('POST /api/learning/quizzes/:id/attempt failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to grade quiz attempt.' });
  }
});

router.get('/bookmarks', auth, async (req, res) => {
  try {
    const items = await listUserBookmarks(req.user.id);
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/learning/bookmarks failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load bookmarks.' });
  }
});

router.post('/bookmarks', auth, writeLimiter, async (req, res) => {
  try {
    const { itemType = 'course', courseId = null, courseCode = null, lessonId = null } = req.body || {};
    if (!['course', 'lesson'].includes(itemType)) {
      return res.status(400).json({ message: 'itemType must be "course" or "lesson".' });
    }
    const result = await addUserBookmark(req.user.id, { itemType, courseId, courseCode, lessonId });
    if (result.badRequest) return res.status(400).json({ message: result.badRequest });
    if (result.notFound) return res.status(404).json({ message: 'Target learning item not found.' });
    return res.status(result.created ? 201 : 200).json({ success: true, bookmark: result.bookmark });
  } catch (err) {
    logger.error('POST /api/learning/bookmarks failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save bookmark.' });
  }
});

router.delete('/bookmarks/:id', auth, writeLimiter, async (req, res) => {
  try {
    const result = await removeUserBookmark(req.user.id, req.params.id);
    if (result.notFound) {
      return res.status(404).json({ message: 'Bookmark not found or not owned by your account.' });
    }
    return res.json({ success: true, removed: result.removed });
  } catch (err) {
    logger.error('DELETE /api/learning/bookmarks/:id failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete bookmark.' });
  }
});

router.get('/notes', auth, async (req, res) => {
  try {
    const items = await listUserNotes(req.user.id, {
      lessonId: req.query.lessonId || null,
      courseId: req.query.courseId || null,
    });
    return res.json({ success: true, items });
  } catch (err) {
    logger.error('GET /api/learning/notes failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to load learning notes.' });
  }
});

router.put('/lessons/:id/note', auth, writeLimiter, async (req, res) => {
  try {
    const result = await upsertUserLessonNote(req.user.id, req.params.id, req.body?.content);
    if (result.badRequest) return res.status(400).json({ message: result.badRequest });
    if (result.notFound) return res.status(404).json({ message: 'Lesson not found.' });
    return res.json({ success: true, note: result.note });
  } catch (err) {
    logger.error('PUT /api/learning/lessons/:id/note failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to save lesson note.' });
  }
});

router.delete('/notes/:noteId', auth, writeLimiter, async (req, res) => {
  try {
    const result = await deleteUserNote(req.user.id, req.params.noteId);
    if (result.notFound) {
      return res.status(404).json({ message: 'Note not found or not owned by your account.' });
    }
    return res.json({ success: true, removed: result.removed });
  } catch (err) {
    logger.error('DELETE /api/learning/notes/:noteId failed', { message: err.message });
    return res.status(500).json({ message: 'Failed to delete lesson note.' });
  }
});

module.exports = router;
