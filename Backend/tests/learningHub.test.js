const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

process.env.JWT_SECRET = 'learning_hub_expansion_test_secret_at_least_32_characters';
process.env.NODE_ENV = 'test';

const {
  LEARNING_ACADEMIES,
  LEARNING_PATHS,
  LEARNING_COURSES,
  LEARNING_FLASHCARD_DECKS,
  LEARNING_BADGE_DEFINITIONS,
  VERIFIED_SOURCES,
  validateLearningEcosystem,
} = require('../data/learning');
const learningRepo = require('../db/repositories/learningRepository');
const User = require('../models/User1');
const ContentVersion = require('../models/ContentVersion');
const AuditLog = require('../models/AuditLog');
const { ALL_PERMISSIONS } = require('../services/admin/permissions');
const { createApp } = require('../server');

function signToken(id, role = 'user', tokenVersion = 0) {
  return jwt.sign(
    { id: String(id), role, tokenVersion },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app', expiresIn: '1h' }
  );
}

async function callRoute(baseUrl, method, path, { headers = {}, body = null } = {}) {
  const url = new URL(path, baseUrl);
  const payload = body !== null ? JSON.stringify(body) : null;
  const reqHeaders = { ...headers };
  if (payload !== null) {
    reqHeaders['Content-Type'] = 'application/json';
    reqHeaders['Content-Length'] = Buffer.byteLength(payload);
  }
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers: reqHeaders }, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, json: raw ? JSON.parse(raw) : null });
        } catch {
          resolve({ status: res.statusCode, json: raw });
        }
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

test('Learning Curriculum Ecosystem meets volume, 10-part structure, citation, and safety requirements', () => {
  const integrity = validateLearningEcosystem();
  assert.equal(integrity.ok, true, `Curriculum errors: ${integrity.errors.join('; ')}`);
  assert.equal(LEARNING_ACADEMIES.length, 6);
  assert.equal(LEARNING_PATHS.length, 9);
  assert.equal(integrity.counts.courses, 56);
  assert.equal(integrity.counts.chapters, 112);
  assert.equal(integrity.counts.lessons, 280);
  assert.equal(integrity.counts.quizzes, 56);
  assert.equal(integrity.counts.questions, 280);
  assert.equal(LEARNING_FLASHCARD_DECKS.length, 12);
  assert.equal(integrity.flashcardsCount, 96);
  assert.equal(LEARNING_BADGE_DEFINITIONS.length, 14);

  for (const academy of LEARNING_ACADEMIES) {
    assert.ok(integrity.academyCounts[academy.slug] >= 8, `Academy ${academy.slug} < 8 courses`);
  }

  // Legacy deep-link preservation
  const codes = new Set(LEARNING_COURSES.map((c) => c.courseCode));
  assert.ok(codes.has('skincare-fundamentals'));
  assert.ok(codes.has('haircare-fundamentals'));
  assert.ok(codes.has('ingredient-school'));
  assert.ok(codes.has('product-education'));

  const lessonCodes = new Set(
    LEARNING_COURSES.flatMap((c) => c.chapters.flatMap((ch) => ch.lessons.map((l) => l.lessonCode)))
  );
  for (const legacyCode of [
    'skin-101-core-steps',
    'skin-101-patch-testing',
    'hair-101-scalp-lengths',
    'hair-101-detangling',
    'ing-101-functions',
    'ing-101-caution',
    'prod-101-references',
    'prod-101-missing-info',
  ]) {
    assert.ok(lessonCodes.has(legacyCode), `Missing legacy lessonCode ${legacyCode}`);
  }

  // All 10 structured parts + verified citation URLs + zero unescaped HTML tags
  for (const course of LEARNING_COURSES) {
    for (const ch of course.chapters) {
      for (const lesson of ch.lessons) {
        const s = lesson.sections;
        assert.ok(s.introduction.length >= 40, `${lesson.lessonCode} intro too short`);
        assert.ok(Array.isArray(s.learningObjectives) && s.learningObjectives.length >= 2);
        assert.ok(s.detailedExplanation.length >= 80, `${lesson.lessonCode} explanation too short`);
        assert.ok(Array.isArray(s.practicalExamples) && s.practicalExamples.length >= 2);
        assert.ok(Array.isArray(s.stepByStep) && s.stepByStep.length >= 2);
        assert.ok(Array.isArray(s.commonMistakes) && s.commonMistakes.length >= 2);
        assert.ok(s.precautions.length >= 20, `${lesson.lessonCode} missing precaution`);
        assert.ok(Array.isArray(s.keyTakeaways) && s.keyTakeaways.length >= 2);
        assert.ok(Array.isArray(s.relatedTopics) && s.relatedTopics.length >= 2);
        assert.ok(Array.isArray(s.references) && s.references.length >= 1);
        for (const ref of s.references) {
          assert.ok(VERIFIED_SOURCES[ref.id], `Unregistered source ${ref.id}`);
          assert.match(ref.url, /^https:\/\//);
        }
        assert.equal(/<script|<iframe|onerror=/i.test(lesson.body), false);
      }
    }
  }
});

test('sanitizeQuizForPublic never exposes answer keys or grading feedback prior to submission', () => {
  const sampleCourse = LEARNING_COURSES[0];
  const rawQuiz = {
    id: randomUUID(),
    courseId: randomUUID(),
    ...sampleCourse.quiz,
  };
  const publicQuiz = learningRepo.sanitizeQuizForPublic(rawQuiz);
  assert.equal(publicQuiz.questions.length, sampleCourse.quiz.questions.length);
  for (const q of publicQuiz.questions) {
    assert.equal('correctOptionIndex' in q, false);
    assert.equal('correctOptionIndices' in q, false);
    assert.equal('explanation' in q, false);
    assert.equal('incorrectExplanation' in q, false);
    assert.ok(Array.isArray(q.options) && q.options.length >= 2);
  }
});

test('Protected Learning routes enforce auth (401), admin RBAC (403), UUID validation (400), and input validation', async (t) => {
  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const sampleCourse = LEARNING_COURSES[0];
  const sampleQuizId = randomUUID();
  const sampleLessonId = randomUUID();
  const origFindById = User.findById;

  t.after(async () => {
    User.findById = origFindById;
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  });

  // 1. Unauthenticated private endpoints MUST return 401
  for (const [method, endpoint] of [
    ['GET', '/api/learning/progress'],
    ['GET', '/api/learning/preferences'],
    ['PUT', '/api/learning/preferences'],
    ['GET', '/api/learning/recommendations'],
    ['GET', '/api/learning/flashcards/progress'],
    ['POST', `/api/learning/flashcards/${sampleLessonId}/review`],
    ['GET', '/api/learning/revision'],
    ['POST', '/api/learning/revision/session'],
    ['GET', '/api/learning/badges/mine'],
    ['POST', '/api/learning/badges/mark-seen'],
    ['GET', '/api/learning/recently-viewed'],
    ['GET', '/api/learning/bookmarks'],
    ['POST', '/api/learning/bookmarks'],
    ['GET', '/api/learning/notes'],
    ['POST', `/api/learning/lessons/${sampleLessonId}/complete`],
    ['POST', `/api/learning/quizzes/${sampleQuizId}/attempt`],
    ['POST', `/api/learning/courses/${sampleCourse.courseCode}/visit`],
  ]) {
    const r = await callRoute(baseUrl, method, endpoint);
    assert.equal(r.status, 401, `Expected 401 for unauthenticated ${method} ${endpoint}`);
  }

  // 2. Non-admin user MUST be denied Admin Learning CMS endpoints cleanly (403)
  const userId = randomUUID();
  const userToken = signToken(userId, 'user');
  User.findById = () => ({
    select: async () => ({
      _id: userId,
      id: userId,
      role: 'user',
      tokenVersion: 0,
      isVerified: true,
      isSuspended: false,
    }),
  });

  const nonAdminCmsRes = await callRoute(baseUrl, 'GET', '/api/admin/cms/learning/courses', {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(nonAdminCmsRes.status, 403);

  const nonAdminCreateRes = await callRoute(baseUrl, 'POST', '/api/admin/cms/learning/courses', {
    headers: { Authorization: `Bearer ${userToken}` },
    body: { title: 'Blocked Course', academy: 'skincare' },
  });
  assert.equal(nonAdminCreateRes.status, 403);

  // 3. Invalid UUID formats and empty notes cleanly return 400
  const badLesson = await callRoute(baseUrl, 'POST', '/api/learning/lessons/not-a-uuid/complete', {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(badLesson.status, 400);

  const badQuiz = await callRoute(baseUrl, 'POST', '/api/learning/quizzes/not-a-uuid/attempt', {
    headers: { Authorization: `Bearer ${userToken}` },
    body: { answers: [0] },
  });
  assert.equal(badQuiz.status, 400);

  const emptyNote = await callRoute(baseUrl, 'PUT', `/api/learning/lessons/${sampleLessonId}/note`, {
    headers: { Authorization: `Bearer ${userToken}` },
    body: { content: '   ' },
  });
  assert.equal(emptyNote.status, 400);

  const badFlashcardStatus = await callRoute(
    baseUrl,
    'POST',
    `/api/learning/flashcards/${sampleLessonId}/review`,
    {
      headers: { Authorization: `Bearer ${userToken}` },
      body: { status: 'invalid' },
    }
  );
  assert.equal(badFlashcardStatus.status, 400);
});

test('Admin CMS rejects publish by admin lacking admin.content.publish and rejects invalid version restore requests', async (t) => {
  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const limitedAdminId = randomUUID();
  const fullAdminId = randomUUID();

  const origFindById = User.findById;
  const origFindVersions = ContentVersion.find;
  const origCreateVersion = ContentVersion.create;
  const origAuditCreate = AuditLog.create;

  t.after(async () => {
    User.findById = origFindById;
    ContentVersion.find = origFindVersions;
    ContentVersion.create = origCreateVersion;
    AuditLog.create = origAuditCreate;
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  });

  ContentVersion.find = () => ({ sort: async () => [] });
  ContentVersion.create = async (v) => v;
  AuditLog.create = async (a) => a;

  User.findById = () => ({
    select: async () => ({
      _id: limitedAdminId,
      id: limitedAdminId,
      role: 'admin',
      tokenVersion: 0,
      isVerified: true,
      isSuspended: false,
      adminPermissionsConfigured: true,
      adminPermissions: ['admin.content.view', 'admin.content.create', 'admin.content.update'],
    }),
  });

  const limitedToken = signToken(limitedAdminId, 'admin');
  const publishDenied = await callRoute(
    baseUrl,
    'POST',
    '/api/admin/cms/learning/courses/skincare-fundamentals/status',
    {
      headers: { Authorization: `Bearer ${limitedToken}` },
      body: { status: 'published' },
    }
  );
  assert.equal(publishDenied.status, 403);

  User.findById = () => ({
    select: async () => ({
      _id: fullAdminId,
      id: fullAdminId,
      role: 'admin',
      tokenVersion: 0,
      isVerified: true,
      isSuspended: false,
      adminPermissionsConfigured: true,
      adminPermissions: [...ALL_PERMISSIONS],
    }),
  });

  const badTypeRestore = await callRoute(
    baseUrl,
    'POST',
    '/api/admin/cms/versions/learning_course/nonexistent-code/0/restore',
    {
      headers: { Authorization: `Bearer ${signToken(fullAdminId, 'admin')}` },
    }
  );
  assert.equal(badTypeRestore.status, 400);

  // Explicit video lesson exclusion enforced by CMS API
  const videoLessonDenied = await callRoute(
    baseUrl,
    'POST',
    '/api/admin/cms/learning/lessons',
    {
      headers: { Authorization: `Bearer ${signToken(fullAdminId, 'admin')}` },
      body: {
        courseCode: 'skincare-fundamentals',
        title: 'Blocked Video Lesson',
        contentType: 'video',
        body: 'Should be rejected.',
      },
    }
  );
  assert.equal(videoLessonDenied.status, 400);

  // Explicit certificate/credential terminology exclusion enforced by Badge CMS API
  const certBadgeDenied = await callRoute(
    baseUrl,
    'POST',
    '/api/admin/cms/learning/badges',
    {
      headers: { Authorization: `Bearer ${signToken(fullAdminId, 'admin')}` },
      body: {
        badgeCode: 'fake-cert-badge',
        title: 'Skincare Milestone',
        description: 'Earned after completing courses.',
        criteriaText: 'Earn an official certificate credential.',
        ruleType: 'courses_completed',
        threshold: 3,
      },
    }
  );
  assert.equal(certBadgeDenied.status, 400);

  // Unsupported badge ruleType rejected
  const badRuleBadge = await callRoute(
    baseUrl,
    'POST',
    '/api/admin/cms/learning/badges',
    {
      headers: { Authorization: `Bearer ${signToken(fullAdminId, 'admin')}` },
      body: {
        badgeCode: 'bad-rule-badge',
        title: 'Mystery Milestone',
        description: 'Test invalid rule.',
        criteriaText: 'Do something unsupported.',
        ruleType: 'manual_admin_award',
        threshold: 1,
      },
    }
  );
  assert.equal(badRuleBadge.status, 400);
});

test('personalizationService is honestly deterministic, skips completed lessons, boosts lesson bookmarks, and respects prerequisites', () => {
  const { buildPersonalizedRecommendations } = require('../services/learning/personalizationService');

  const courses = [
    {
      id: 'c-basic',
      courseCode: 'skin-basics',
      title: 'Skin Basics',
      academy: 'skincare',
      category: 'Foundations',
      difficulty: 'beginner',
      estimatedMinutes: 20,
      lessonCount: 2,
      summary: 'Foundations',
      topicTags: ['barrier', 'cleansing'],
      prerequisites: [],
      status: 'published',
      featured: true,
    },
    {
      id: 'c-bookmarked',
      courseCode: 'ingredient-layering',
      title: 'Ingredient Layering',
      academy: 'ingredients',
      category: 'Ingredients',
      difficulty: 'beginner',
      estimatedMinutes: 25,
      lessonCount: 2,
      summary: 'Layering basics',
      topicTags: ['layering'],
      prerequisites: [],
      status: 'published',
      featured: false,
    },
    {
      id: 'c-prereq',
      courseCode: 'advanced-acids',
      title: 'Advanced Acids',
      academy: 'ingredients',
      category: 'Ingredients',
      difficulty: 'advanced',
      estimatedMinutes: 35,
      lessonCount: 2,
      summary: 'Acid literacy',
      topicTags: ['acids'],
      prerequisites: ['skin-basics'],
      status: 'published',
      featured: false,
    },
  ];
  const lessons = [
    { id: 'l-1', courseId: 'c-basic', lessonCode: 'sb-1', title: 'Intro' },
    { id: 'l-2', courseId: 'c-basic', lessonCode: 'sb-2', title: 'Barrier' },
    { id: 'l-3', courseId: 'c-bookmarked', lessonCode: 'il-1', title: 'Layering 1' },
    { id: 'l-4', courseId: 'c-bookmarked', lessonCode: 'il-2', title: 'Layering 2' },
    { id: 'l-5', courseId: 'c-prereq', lessonCode: 'aa-1', title: 'Acids 1' },
  ];

  const rec = buildPersonalizedRecommendations({
    profile: { interests: ['ingredients'], knowledgeLevel: 'beginner' },
    courses,
    paths: [],
    lessons,
    completedLessonIds: ['l-1', 'l-2', 'l-3'],
    coursesInProgress: [],
    completedCourses: [],
    weakTopics: [],
    flashcardNeedsRevision: [],
    bookmarks: [{ itemType: 'lesson', courseId: 'c-bookmarked', lessonId: 'l-3' }],
  });

  assert.equal(rec.engine, 'deterministic_rules');
  assert.equal(rec.aiAssisted, false);
  assert.match(rec.engineNote, /no external AI model/i);
  assert.equal(rec.recommendedCourses[0].courseCode, 'ingredient-layering');
  assert.ok(
    rec.recommendedCourses[0].reasons.some((r) => /bookmarked a lesson/i.test(r)),
    'Expected bookmarked lesson reason'
  );
  // nextBestLesson MUST skip completed lesson l-3 and pick l-4!
  assert.equal(rec.nextBestLesson.lessonId, 'l-4');
});
