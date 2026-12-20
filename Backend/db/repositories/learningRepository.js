const { eq, and, asc, desc } = require('drizzle-orm');
const { getDb } = require('../pool');
const {
  learningCourses,
  learningChapters,
  learningLessons,
  learningQuizzes,
  learningQuizAttempts,
  userLessonProgress,
} = require('../schema');

async function listPublishedCourses({ academy } = {}) {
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
  const [row] = await db
    .insert(learningCourses)
    .values(data)
    .onConflictDoUpdate({
      target: learningCourses.courseCode,
      set: {
        title: data.title,
        summary: data.summary,
        difficulty: data.difficulty,
        status: data.status,
        updatedAt: new Date(),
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
  const [row] = await db
    .insert(learningLessons)
    .values({ chapterId, ...data })
    .onConflictDoUpdate({
      target: learningLessons.lessonCode,
      set: { title: data.title, body: data.body, status: data.status, updatedAt: new Date() },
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

async function recordQuizAttempt(userId, quizId, { scorePct, passed, answers = [] }) {
  const db = getDb();
  const [row] = await db
    .insert(learningQuizAttempts)
    .values({ userId, quizId, scorePct, passed: Boolean(passed), answers })
    .returning();
  return row;
}

module.exports = {
  listPublishedCourses,
  upsertCourse,
  createChapter,
  upsertLesson,
  markLessonProgress,
  listUserLessonProgress,
  createQuiz,
  recordQuizAttempt,
};
