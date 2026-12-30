const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const RUN_PG = process.env.RUN_POSTGRES_INTEGRATION === '1';

const { closePostgresPool } = require('../db/pool');
const userRepo = require('../db/repositories/userRepository');
const skinRepo = require('../db/repositories/skinRepository');
const hairRepo = require('../db/repositories/hairRepository');
const dashboardRepo = require('../db/repositories/dashboardRepository');
const catalogRepo = require('../db/repositories/catalogRepository');
const routineRepo = require('../db/repositories/routineRepository');
const journalRepo = require('../db/repositories/journalRepository');
const assistantRepo = require('../db/repositories/assistantRepository');
const adminRepo = require('../db/repositories/adminRepository');
const guestRepo = require('../db/repositories/guestSessionRepository');
const learningRepo = require('../db/repositories/learningRepository');
const {
  storePrivateImage,
  readStoredImage,
  deleteStoredImage,
} = require('../services/skin/imageStorageService');

test(
  'PostgreSQL 16 full repository integration suite (Auth, Isolation, Cascade, Catalog, Routines, Journal, AI, Admin)',
  { skip: !RUN_PG ? 'Set RUN_POSTGRES_INTEGRATION=1 with DATABASE_URL to run' : false },
  async (t) => {
    const suffix = crypto.randomBytes(4).toString('hex');
    const emailA = `pg-int-a-${suffix}@invalid.local`;
    const emailB = `pg-int-b-${suffix}@invalid.local`;
    const pwHash = await bcrypt.hash('TestPass123!', 4);

    let userA = null;
    let userB = null;

    t.after(async () => {
      try {
        if (userA) await userRepo.deleteUserAccountCascade(userA.id, emailA);
        if (userB) await userRepo.deleteUserAccountCascade(userB.id, emailB);
      } finally {
        await closePostgresPool().catch(() => {});
      }
    });

    await t.test('Auth & OTP: unique normalized email, token_version revocation, atomic OTP cap', async () => {
      userA = await userRepo.createUser({
        username: 'PG User A',
        email: emailA.toUpperCase(),
        passwordHash: pwHash,
        isVerified: true,
      });
      userB = await userRepo.createUser({
        username: 'PG User B',
        email: emailB,
        passwordHash: pwHash,
        isVerified: true,
      });
      assert.equal(userA.email, emailA);

      await assert.rejects(() =>
        userRepo.createUser({ username: 'Dup', email: emailA, passwordHash: pwHash })
      );

      const bumped = await userRepo.bumpTokenVersion(userA.id);
      assert.equal(bumped.tokenVersion, 1);

      const otp = await userRepo.saveOtpRecord({
        email: emailA,
        purpose: 'register',
        otpHash: pwHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      });
      const attempt1 = await userRepo.incrementOtpAttempts(otp.id, 2);
      const attempt2 = await userRepo.incrementOtpAttempts(otp.id, 2);
      const attempt3 = await userRepo.incrementOtpAttempts(otp.id, 2);
      assert.equal(attempt1.attempts, 1);
      assert.equal(attempt2.attempts, 2);
      assert.equal(attempt3, null, 'Atomic attempt cap must block attempts >= max');
      await userRepo.deleteOtpById(otp.id);
    });

    await t.test('Skin, Hair & Dashboard: persistence, nullable confidence & cross-user isolation', async () => {
      const sp = await skinRepo.upsertSkinProfile(userA.id, {
        skinType: 'combination',
        concerns: ['oiliness'],
      });
      assert.equal(sp.skinType, 'combination');
      assert.equal(await skinRepo.getSkinProfile(userB.id), null);

      const assess = await skinRepo.createSkinAssessment(userA.id, {
        method: 'ai',
        status: 'COMPLETED',
        confidence: null,
      });
      assert.equal(assess.confidence, null);
      assert.equal((await skinRepo.listSkinAssessments(userB.id)).length, 0);

      const hp = await hairRepo.upsertHairProfile(userA.id, { hairType: 'wavy', porosity: 'medium' });
      assert.equal(hp.hairType, 'wavy');
      assert.equal(await hairRepo.getHairProfile(userB.id), null);

      const entry = await dashboardRepo.addAnalysisHistoryEntry(userA.id, {
        skinType: 'Combination',
        result: 'Balanced routine',
        confidence: null,
      });
      assert.equal(entry.confidence, null);
      assert.equal(await dashboardRepo.deleteAnalysisHistoryEntry(userB.id, entry.id), false);
      assert.equal(await dashboardRepo.deleteAnalysisHistoryEntry(userA.id, entry.id), true);
    });

    await t.test('Catalog, Routines, Shelf & Journal: M:N, idempotency, isolation', async () => {
      const prods = await catalogRepo.listCatalogProducts({ limit: 5 });
      assert.ok(Array.isArray(prods));

      await catalogRepo.saveProductBookmark(userA.id, 'PROD001', { name: 'Test Ref' });
      assert.equal((await catalogRepo.listSavedProducts(userB.id)).length, 0);
      assert.equal(await catalogRepo.removeSavedProduct(userA.id, 'PROD001'), true);

      const { routine, steps } = await routineRepo.createRoutineWithSteps(
        userA.id,
        { name: 'AM Routine', routineType: 'skincare', timeOfDay: 'AM' },
        [{ stepName: 'Gentle Cleanser', category: 'Cleanser' }]
      );
      assert.equal(steps.length, 1);
      const log1 = await routineRepo.toggleRoutineLog(userA.id, {
        routineId: routine.id,
        stepId: steps[0].id,
        dateKey: '2026-12-20',
        completed: true,
      });
      const log2 = await routineRepo.toggleRoutineLog(userA.id, {
        routineId: routine.id,
        stepId: steps[0].id,
        dateKey: '2026-12-20',
        completed: false,
      });
      assert.equal(log1.id, log2.id, 'Unique (user, step, dateKey) upsert must preserve row');
      assert.equal(log2.completed, false);
      assert.equal((await routineRepo.listRoutines(userB.id)).length, 0);

      await routineRepo.addShelfProduct(userA.id, { name: 'Daily Moisturizer', status: 'active' });
      assert.equal((await routineRepo.listShelfProducts(userB.id)).length, 0);

      const n1 = await routineRepo.createNotificationIdempotent(userA.id, {
        kind: 'reminder',
        title: 'AM Check',
        dedupeKey: `am-${suffix}`,
      });
      const n2 = await routineRepo.createNotificationIdempotent(userA.id, {
        kind: 'reminder',
        title: 'AM Check',
        dedupeKey: `am-${suffix}`,
      });
      assert.ok(n1?.id);
      assert.equal(n2, null, 'Duplicate notification dedupeKey must be ignored');

      const je = await journalRepo.createJournalEntry(userA.id, {
        title: 'Calm day',
        entryType: 'note',
        dateKey: '2026-12-20',
        notes: 'No irritation',
      });
      assert.equal(await journalRepo.deleteJournalEntry(userB.id, je.id), false);
      assert.equal(await journalRepo.deleteJournalEntry(userA.id, je.id), true);

      const ci1 = await journalRepo.upsertDailyCheckIn(userA.id, {
        checkInType: 'skincare',
        dateKey: '2026-12-20',
        observations: { dryness: 'low' },
      });
      const ci2 = await journalRepo.upsertDailyCheckIn(userA.id, {
        checkInType: 'skincare',
        dateKey: '2026-12-20',
        observations: { dryness: 'none' },
      });
      assert.equal(ci1.id, ci2.id);
    });

    await t.test('AI Assistant, Audit Logs & Cascade Deletion', async () => {
      const conv = await assistantRepo.createConversation(userA.id, 'Ingredient question');
      const msg = await assistantRepo.appendMessage(userA.id, conv.id, {
        role: 'user',
        content: 'What is niacinamide?',
      });
      assert.ok(msg?.id);
      assert.equal(await assistantRepo.getConversationForUser(userB.id, conv.id), null);
      assert.equal(await assistantRepo.appendMessage(userB.id, conv.id, { role: 'user', content: 'hijack' }), null);

      const audit = await adminRepo.recordAuditLog({
        actorId: userA.id,
        actorRole: 'user',
        action: 'test.pg_integration',
        targetType: 'user',
        targetId: userA.id,
      });
      assert.ok(audit?.id);

      // Prompt 2: Guest session lifecycle (create, lookup, revoke, purge)
      const guestJti = `guest-jti-${suffix}`;
      const gs = await guestRepo.createGuestSession({
        username: 'Guest Tester',
        tokenJti: guestJti,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });
      assert.ok(gs?.id);
      assert.ok(await guestRepo.findActiveGuestSessionByJti(guestJti));
      assert.equal(await guestRepo.revokeGuestSessionByJti(guestJti), true);
      assert.equal(await guestRepo.findActiveGuestSessionByJti(guestJti), null);

      // Prompt 2: Learning Hub hierarchy & progress
      const course = await learningRepo.upsertCourse({
        courseCode: `test-course-${suffix}`,
        academy: 'skincare',
        title: 'Test Barrier Course',
        status: 'published',
      });
      const chapter = await learningRepo.createChapter(course.id, { title: 'Ch 1' });
      const lesson = await learningRepo.upsertLesson(chapter.id, {
        lessonCode: `test-lesson-${suffix}`,
        title: 'Lesson 1',
        status: 'published',
      });
      const prog = await learningRepo.markLessonProgress(userA.id, lesson.id, { completed: true });
      assert.equal(prog.completed, true);
      assert.equal((await learningRepo.listUserLessonProgress(userB.id)).length, 0);

      // Cleanup synthetic guest & learning rows
      await guestRepo.purgeExpiredGuestSessions(new Date(Date.now() + 2 * 60 * 60 * 1000));
      const { getDb } = require('../db/pool');
      const { learningCourses } = require('../db/schema');
      const { eq } = require('drizzle-orm');
      await getDb().delete(learningCourses).where(eq(learningCourses.id, course.id));

      // Phase 3: Durable PostgreSQL private skin-image storage scoped by UUID user ID
      const prevRet = process.env.SKIN_IMAGE_RETENTION_DAYS;
      const prevDriver = process.env.SKIN_IMAGE_STORAGE_DRIVER;
      process.env.SKIN_IMAGE_RETENTION_DAYS = '3';
      process.env.SKIN_IMAGE_STORAGE_DRIVER = 'database';
      try {
        const fakePhoto = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
        const storedImg = await storePrivateImage({
          userId: userA.id,
          buffer: fakePhoto,
          format: 'jpeg',
        });
        assert.equal(storedImg.retained, true);
        assert.equal(storedImg.driver, 'database');
        assert.deepEqual(
          await readStoredImage({ userId: userA.id, storageKey: storedImg.storageKey }),
          fakePhoto
        );
        assert.equal(
          await readStoredImage({ userId: userB.id, storageKey: storedImg.storageKey }),
          null,
          'Other user cannot read private image blob'
        );
        const delImg = await deleteStoredImage({
          userId: userA.id,
          storageKey: storedImg.storageKey,
        });
        assert.equal(delImg.deleted, true);
        assert.equal(
          await readStoredImage({ userId: userA.id, storageKey: storedImg.storageKey }),
          null
        );
      } finally {
        if (prevRet === undefined) delete process.env.SKIN_IMAGE_RETENTION_DAYS;
        else process.env.SKIN_IMAGE_RETENTION_DAYS = prevRet;
        if (prevDriver === undefined) delete process.env.SKIN_IMAGE_STORAGE_DRIVER;
        else process.env.SKIN_IMAGE_STORAGE_DRIVER = prevDriver;
      }

      const deleted = await userRepo.deleteUserAccountCascade(userA.id, emailA);
      assert.equal(deleted, true);
      assert.equal(await userRepo.findUserById(userA.id), null);
      assert.equal(await skinRepo.getSkinProfile(userA.id), null, 'FK cascade must remove skin profile');
      userA = null;
    });

    await t.test('Expanded Learning Hub catalog queries, server quiz grading, certificates, bookmarks & notes isolation', async () => {
      const suffix = Date.now();
      const studentA = await userRepo.createUser({
        name: 'Learner A',
        email: `learn-a-${suffix}@example.com`,
        passwordHash: '$2a$10$abcdefghijklmnopqrstuv',
        isVerified: true,
      });
      const studentB = await userRepo.createUser({
        name: 'Learner B',
        email: `learn-b-${suffix}@example.com`,
        passwordHash: '$2a$10$abcdefghijklmnopqrstuv',
        isVerified: true,
      });

      try {
        // 1. Verify full seeded 6-academy / 50-course / 250-lesson catalog
        const overview = await learningRepo.getLearningOverview();
        assert.equal(overview.totals.academiesCount, 6);
        assert.equal(overview.totals.pathsCount, 6);
        assert.ok(overview.totals.coursesCount >= 50);
        assert.ok(overview.totals.lessonsCount >= 250);
        assert.ok(overview.totals.quizzesCount >= 50);

        const filtered = await learningRepo.queryCatalogCourses({
          academy: 'ingredients',
          search: 'niacinamide',
          limit: 10,
        });
        assert.ok(filtered.items.some((c) => c.courseCode === 'niacinamide-explained'));

        // 2. Public detail strips correctOptionIndex completely
        const publicDetail = await learningRepo.getCourseDetailByCode('skincare-fundamentals');
        assert.ok(publicDetail);
        assert.ok(publicDetail.chapters.length >= 2);
        assert.ok(publicDetail.quiz && publicDetail.quiz.questions.length >= 5);
        for (const q of publicDetail.quiz.questions) {
          assert.equal('correctOptionIndex' in q, false);
        }

        // 3. Student A visits course, completes all lessons, passes quiz -> earns deterministic certificate
        const { getDb } = require('../db/pool');
        const { learningQuizzes } = require('../db/schema');
        const { eq } = require('drizzle-orm');

        const visit = await learningRepo.recordCourseVisit(studentA.id, 'skincare-fundamentals');
        assert.equal(visit.completionPct, 0);
        assert.equal(visit.certificateCode, null);

        const allLessons = publicDetail.chapters.flatMap((ch) => ch.lessons);
        for (const lesson of allLessons) {
          await learningRepo.completeLessonAndSyncCourse(studentA.id, lesson.id);
        }

        // Still no certificate before passing the quiz!
        const beforeQuiz = await learningRepo.getUserLearningDashboard(studentA.id);
        assert.equal(beforeQuiz.summary.lessonsCompleted, allLessons.length);
        assert.equal(beforeQuiz.summary.coursesCompleted, 0);

        const [quizSecretRow] = await getDb()
          .select()
          .from(learningQuizzes)
          .where(eq(learningQuizzes.id, publicDetail.quiz.id))
          .limit(1);
        const correctAnswers = quizSecretRow.questions.map((q) => q.correctOptionIndex);
        const graded = await learningRepo.gradeAndRecordQuizAttempt(
          studentA.id,
          publicDetail.quiz.id,
          correctAnswers
        );
        assert.equal(graded.passed, true);
        assert.equal(graded.scorePct, 100);
        assert.ok(graded.courseProgress.certificateCode);

        // 4. Bookmarks & Personal Notes isolated strictly per user
        const bm = await learningRepo.addUserBookmark(studentA.id, {
          itemType: 'course',
          courseCode: 'skincare-fundamentals',
        });
        assert.ok(bm.bookmark.id);
        const noteRes = await learningRepo.upsertUserLessonNote(
          studentA.id,
          allLessons[0].id,
          'Remember lukewarm water and gentle moisturizer!'
        );
        assert.ok(noteRes.note.id);

        // Student B sees ZERO bookmarks/notes from A and CANNOT delete A's bookmark or note
        assert.equal((await learningRepo.listUserBookmarks(studentB.id)).length, 0);
        assert.equal((await learningRepo.listUserNotes(studentB.id)).length, 0);
        const deniedBm = await learningRepo.removeUserBookmark(studentB.id, bm.bookmark.id);
        assert.equal(deniedBm.notFound, true);
        const deniedNote = await learningRepo.deleteUserNote(studentB.id, noteRes.note.id);
        assert.equal(deniedNote.notFound, true);

        const dashA = await learningRepo.getUserLearningDashboard(studentA.id);
        assert.equal(dashA.summary.coursesCompleted, 1);
        assert.equal(dashA.summary.certificatesEarned, 1);
        assert.equal(dashA.summary.bookmarksCount, 1);
        assert.equal(dashA.summary.notesCount, 1);
      } finally {
        await userRepo.deleteUserAccountCascade(studentA.id, studentA.email);
        await userRepo.deleteUserAccountCascade(studentB.id, studentB.email);
      }
    });
  }
);
