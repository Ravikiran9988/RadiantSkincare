const test = require('node:test');
const assert = require('node:assert/strict');
const schema = require('../db/schema');
const { shouldUseSsl, checkPostgresReady } = require('../db/pool');

test('Task 10E: Drizzle PostgreSQL schema exports all domain tables & SSL helper works', async (t) => {
  await t.test('exports all 65 normalized relational tables', () => {
    const tableNames = Object.keys(schema);
    assert.equal(tableNames.length, 65);
    for (const required of [
      'users',
      'otpVerifications',
      'skinProfiles',
      'skinAssessments',
      'skincarePlans',
      'hairProfiles',
      'haircarePlans',
      'catalogProducts',
      'ingredients',
      'productIngredients',
      'routines',
      'routineSteps',
      'routineLogs',
      'shelfProducts',
      'patchTestRecords',
      'journalEntries',
      'dailyCheckIns',
      'personalGoals',
      'aiConversations',
      'aiMessages',
      'aiFeedback',
      'contentItems',
      'notifications',
      'adminAuditLogs',
      'platformSettings',
      'guestSessions',
      'routineTemplates',
      'learningAcademies',
      'learningPaths',
      'learningCourses',
      'learningChapters',
      'learningLessons',
      'learningQuizzes',
      'learningQuizAttempts',
      'userLessonProgress',
      'userCourseProgress',
      'learningBookmarks',
      'userLessonNotes',
      'learningUserProfiles',
      'learningFlashcardDecks',
      'learningFlashcards',
      'userFlashcardProgress',
      'learningBadgeDefinitions',
      'userLearningBadges',
      'learningActivityEvents',
      'featureFlags',
      'migrationAuditRecords',
      'ragKnowledgeRecords',
      'ragKnowledgeChunks',
      'ragIngestionJobs',
    ]) {
      assert.ok(schema[required], `Missing schema table export: ${required}`);
    }
  });

  await t.test('shouldUseSsl enables TLS for Neon/sslmode=require and disables for local', () => {
    assert.deepEqual(
      shouldUseSsl('postgresql://u:p@ep-abc-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require'),
      { rejectUnauthorized: true }
    );
    assert.equal(shouldUseSsl('postgresql://postgres:pw@127.0.0.1:5432/test?sslmode=disable'), false);
    assert.equal(shouldUseSsl('postgresql://postgres:pw@127.0.0.1:5432/test'), false);
  });

  await t.test('checkPostgresReady reports configured=false when DATABASE_URL is absent', async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      const status = await checkPostgresReady();
      assert.equal(status.configured, false);
      assert.equal(status.ready, false);
    } finally {
      if (saved === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = saved;
    }
  });
});
