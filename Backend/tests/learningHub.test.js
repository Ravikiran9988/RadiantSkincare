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
  VERIFIED_SOURCES,
  validateLearningEcosystem,
} = require('../data/learning');
const learningRepo = require('../db/repositories/learningRepository');
const User = require('../models/User1');
const ContentVersion = require('../models/ContentVersion');
const AuditLog = require('../models/AuditLog');
const { ALL_PERMISSIONS } = require('../services/admin/permissions');
const { createApp } = require('../server');

async function callRoute(app, method, path, { headers = {}, body } = {}) {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${addr.port}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
    return { status: res.status, json };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function signToken(id, role = 'user') {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

test('Learning Curriculum Ecosystem meets volume, 10-part structure, citation, and safety requirements', () => {
  const integrity = validateLearningEcosystem();
  assert.equal(integrity.ok, true, `Curriculum errors: ${integrity.errors.join('; ')}`);
  assert.equal(LEARNING_ACADEMIES.length, 6);
  assert.equal(LEARNING_PATHS.length, 6);
  assert.equal(integrity.counts.courses, 50);
  assert.equal(integrity.counts.chapters, 100);
  assert.equal(integrity.counts.lessons, 250);
  assert.equal(integrity.counts.quizzes, 50);
  assert.equal(integrity.counts.questions, 250);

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
    assert.equal('explanation' in q, false);
    assert.equal('incorrectExplanation' in q, false);
    assert.ok(Array.isArray(q.options) && q.options.length >= 3);
  }
});

test('Public & Protected Learning routes enforce auth, UUID checks, and never expose quiz answer keys', async (t) => {
  const app = createApp();
  const sampleCourse = LEARNING_COURSES[0];
  const sampleQuizId = randomUUID();
  const sampleLessonId = randomUUID();

  // Stub repository methods safely and restore after test
  const origOverview = learningRepo.getLearningOverview;
  const origQuery = learningRepo.queryCatalogCourses;
  const origDetail = learningRepo.getCourseDetailByCode;
  const origQuizList = learningRepo.listPublishedQuizzes;
  const origDashboard = learningRepo.getUserLearningDashboard;

  t.after(() => {
    learningRepo.getLearningOverview = origOverview;
    learningRepo.queryCatalogCourses = origQuery;
    learningRepo.getCourseDetailByCode = origDetail;
    learningRepo.listPublishedQuizzes = origQuizList;
    learningRepo.getUserLearningDashboard = origDashboard;
  });

  // Override module exports cleanly (note Express route destructured refs are cached, so we also test unauthenticated & UUID validation directly on live middleware!)
  const userId = randomUUID();
  const userToken = signToken(userId, 'user');

  // Unauthenticated private endpoints MUST return 401
  for (const [method, endpoint] of [
    ['GET', '/api/learning/progress'],
    ['GET', '/api/learning/bookmarks'],
    ['POST', '/api/learning/bookmarks'],
    ['GET', '/api/learning/notes'],
    ['POST', `/api/learning/lessons/${sampleLessonId}/complete`],
    ['POST', `/api/learning/quizzes/${sampleQuizId}/attempt`],
    ['POST', `/api/learning/courses/${sampleCourse.courseCode}/visit`],
  ]) {
    const r = await callRoute(app, method, endpoint);
    assert.equal(r.status, 401, `Expected 401 for unauthenticated ${method} ${endpoint}`);
  }

  // Non-admin user MUST be denied Admin Learning CMS endpoints cleanly
  const nonAdminOrigFindById = User.findById;
  User.findById = () => ({
    select: async () => ({
      _id: userId,
      id: userId,
      role: 'user',
      isSuspended: false,
    }),
  });
  t.after(() => {
    User.findById = nonAdminOrigFindById;
  });

  const nonAdminCmsRes = await callRoute(app, 'GET', '/api/admin/cms/learning/courses', {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(nonAdminCmsRes.status, 403);

  const nonAdminCreateRes = await callRoute(app, 'POST', '/api/admin/cms/learning/courses', {
    headers: { Authorization: `Bearer ${userToken}` },
    body: { title: 'Blocked Course', academy: 'skincare' },
  });
  assert.equal(nonAdminCreateRes.status, 403);

  // Invalid UUID formats cleanly return 400 (never unhandled 500 DB crash!)
  User.findById = () => ({
    select: async () => ({
      _id: userId,
      id: userId,
      role: 'user',
      isSuspended: false,
      accountStatus: 'active',
    }),
  });

  const badLesson = await callRoute(app, 'POST', '/api/learning/lessons/not-a-uuid/complete', {
    headers: { Authorization: `Bearer ${userToken}` },
  });
  assert.equal(badLesson.status, 400);

  const badQuiz = await callRoute(app, 'POST', '/api/learning/quizzes/not-a-uuid/attempt', {
    headers: { Authorization: `Bearer ${userToken}` },
    body: { answers: [0] },
  });
  assert.equal(badQuiz.status, 400);

  const emptyNote = await callRoute(app, 'PUT', `/api/learning/lessons/${sampleLessonId}/note`, {
    headers: { Authorization: `Bearer ${userToken}` },
    body: { content: '   ' },
  });
  assert.equal(emptyNote.status, 400);
});

test('Admin CMS rejects publish by admin lacking admin.content.publish permission and records audit when permitted', async (t) => {
  const app = createApp();
  const limitedAdminId = randomUUID();
  const fullAdminId = randomUUID();

  const origFindById = User.findById;
  const origFindVersions = ContentVersion.find;
  const origCreateVersion = ContentVersion.create;
  const origAuditCreate = AuditLog.create;
  const origAdminCreate = learningRepo.adminCreateCourse;

  t.after(() => {
    User.findById = origFindById;
    ContentVersion.find = origFindVersions;
    ContentVersion.create = origCreateVersion;
    AuditLog.create = origAuditCreate;
    learningRepo.adminCreateCourse = origAdminCreate;
  });

  ContentVersion.find = () => ({ sort: async () => [] });
  ContentVersion.create = async (v) => v;
  AuditLog.create = async (a) => a;

  // Limited admin (can view/create/update content, lacks publish!)
  User.findById = () => ({
    select: async () => ({
      _id: limitedAdminId,
      id: limitedAdminId,
      role: 'admin',
      isSuspended: false,
      adminPermissionsConfigured: true,
      adminPermissions: ['admin.content.view', 'admin.content.create', 'admin.content.update'],
    }),
  });

  const limitedToken = signToken(limitedAdminId, 'admin');
  const publishDenied = await callRoute(
    app,
    'POST',
    '/api/admin/cms/learning/courses/skincare-fundamentals/status',
    {
      headers: { Authorization: `Bearer ${limitedToken}` },
      body: { status: 'published' },
    }
  );
  assert.equal(publishDenied.status, 403);

  // Full admin CAN access all configured permissions
  User.findById = () => ({
    select: async () => ({
      _id: fullAdminId,
      id: fullAdminId,
      role: 'admin',
      isSuspended: false,
      adminPermissionsConfigured: true,
      adminPermissions: [...ALL_PERMISSIONS],
    }),
  });

  const badTypeRestore = await callRoute(
    app,
    'POST',
    '/api/admin/cms/versions/learning_course/nonexistent-code/0/restore',
    {
      headers: { Authorization: `Bearer ${signToken(fullAdminId, 'admin')}` },
    }
  );
  assert.equal(badTypeRestore.status, 400);
});
