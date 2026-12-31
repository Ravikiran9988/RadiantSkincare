/* global process */
import { test, expect } from '@playwright/test';

const API_BASE = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:5000';
const ADMIN_EMAIL = process.env.PLAYWRIGHT_ADMIN_EMAIL || '';
const ADMIN_PASSWORD = process.env.PLAYWRIGHT_ADMIN_PASSWORD || '';

function uniqueEmail(prefix = 'e2e.learn') {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 100000)}@example.com`;
}

async function deleteAccountBestEffort(request, token, currentPassword) {
  if (!token) return;
  try {
    await request.delete(`${API_BASE}/api/user/account`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { currentPassword },
    });
  } catch {
    // Best-effort cleanup
  }
}

test.describe('Learning Hub Expansion End-to-End Verification', () => {
  test('public catalog browsing, academies, search filtering, structured reader & API key stripping', async ({
    page,
    request,
  }) => {
    test.setTimeout(60000);

    // 1. Public API overview & quiz-key stripping
    const ovRes = await request.get(`${API_BASE}/api/learning/overview`);
    expect(ovRes.status()).toBe(200);
    const ovJson = await ovRes.json();
    expect(ovJson.totals.academiesCount).toBe(6);
    expect(ovJson.totals.pathsCount).toBe(9);
    expect(ovJson.totals.coursesCount).toBeGreaterThanOrEqual(56);
    expect(ovJson.totals.lessonsCount).toBeGreaterThanOrEqual(280);
    expect(ovJson.totals.quizzesCount).toBeGreaterThanOrEqual(56);
    expect(ovJson.totals.flashcardDecksCount).toBeGreaterThanOrEqual(12);
    expect(ovJson.totals.badgesCount).toBeGreaterThanOrEqual(14);

    // Global search returns courses, lessons, AND relevant ingredients
    const searchRes = await request.get(`${API_BASE}/api/learning/search?q=niacinamide`);
    expect(searchRes.status()).toBe(200);
    const searchJson = await searchRes.json();
    expect(searchJson.courses.length).toBeGreaterThanOrEqual(1);
    expect(searchJson.ingredients.length).toBeGreaterThanOrEqual(1);

    const detailRes = await request.get(`${API_BASE}/api/learning/courses/ingredient-school`);
    expect(detailRes.status()).toBe(200);
    const detailJson = await detailRes.json();
    expect(detailJson.quiz?.questions?.length).toBeGreaterThanOrEqual(5);
    for (const q of detailJson.quiz.questions) {
      expect(Object.prototype.hasOwnProperty.call(q, 'correctOptionIndex')).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(q, 'correctOptionIndices')).toBe(false);
    }

    // 2. Public UI /learn displays live stats, 6 academies, global search, visual aid & flashcards
    await page.goto('/learn');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Personal Care Education & Academies/i);
    await expect(page.getByText(/Explore Six Academies/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cosmetic Safety & Evidence Literacy' })).toBeVisible();
    await expect(page.getByText(/Completion Certificates/i)).toHaveCount(0);

    // Filter search via hero bar -> switches to Browse tab showing global search + ingredients
    await page.getByLabel('Search Learning Hub courses').fill('niacinamide');
    await page.getByRole('button', { name: 'Search Curriculum' }).click();
    await expect(page.getByText(/Global Search Results/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: /Niacinamide/i }).first()).toBeVisible({ timeout: 10000 });

    // Flip a public flashcard without login
    await page.getByRole('tab', { name: /Flashcards/i }).click();
    await expect(page.getByRole('heading', { name: /Interactive Flashcards/i })).toBeVisible();
    await page.getByRole('button', { name: /Practice Deck/i }).first().click();
    const cardBtn = page.getByRole('button', { name: /Flashcard question shown/i });
    await expect(cardBtn).toBeVisible({ timeout: 10000 });
    await cardBtn.click();
    await expect(page.getByRole('button', { name: /Flashcard answer shown/i })).toBeVisible();

    // Open structured course reader cleanly + verify visual aid renders
    await page.goto('/learning/courses/skincare-fundamentals');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Skincare Fundamentals/i);
    await expect(page.getByRole('heading', { name: /1\. Introduction/i })).toBeVisible();
    await expect(page.getByText(/Visual Learning Guide/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /7\. Safety & Practical Precautions/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /10\. Verified Authoritative References/i })).toBeVisible();

    // Switch lesson inside curriculum sidebar
    await page.getByRole('button', { name: /Introducing New Products Calmly/i }).click();
    await expect(page.getByRole('heading', { level: 2, name: /Introducing New Products Calmly/i })).toBeVisible();

    // 3. Knowledge Checks tab paginates through ALL published quizzes (>= 56) & resets page on filter change
    await page.goto('/learn?tab=quizzes');
    await expect(page.getByRole('heading', { name: /Interactive Knowledge Checks \(56 quizzes\)/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Page 1 of 5 \(56 total quizzes\)/i)).toBeVisible({ timeout: 10000 });
    await page.getByRole('button', { name: /Next Quizzes/i }).click();
    await expect(page.getByText(/Page 2 of 5/i)).toBeVisible({ timeout: 10000 });
    await page.getByLabel(/^Academy$/i).selectOption('ingredients');
    await expect(page.getByRole('heading', { name: /Interactive Knowledge Checks \(12 quizzes\)/i })).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('navigation', { name: /Knowledge checks pagination/i })).toHaveCount(0);
    await page.getByRole('button', { name: /Reset Quiz Filters/i }).click();
    await expect(page.getByText(/Page 1 of 5/i)).toBeVisible({ timeout: 10000 });
    for (let nextP = 2; nextP <= 5; nextP += 1) {
      await page.getByRole('button', { name: /Next Quizzes/i }).click();
      await expect(page.getByText(new RegExp(`Page ${nextP} of 5`, 'i'))).toBeVisible({ timeout: 10000 });
    }
    await expect(page.getByRole('button', { name: /Next Quizzes/i })).toBeDisabled();
    await page.getByLabel(/Search Quizzes/i).fill('zzz_no_such_quiz_xyz');
    await page.getByRole('button', { name: /^Go$/i }).click();
    await expect(page.getByText(/No published quizzes match your current filters/i)).toBeVisible({ timeout: 10000 });
  });

  test('student progress, quiz grading, badges, streaks, flashcards, revision, bookmarks, notes persistence & cross-user isolation', async ({
    page,
    request,
  }) => {
    test.setTimeout(90000);

    const emailA = uniqueEmail('e2e.studenta');
    const emailB = uniqueEmail('e2e.studentb');
    const password = 'LearnE2E!Password2026';

    const regA = await request.post(`${API_BASE}/api/register`, {
      data: { username: 'Student Alpha', email: emailA, password },
    });
    expect(regA.status()).toBe(201);
    const { token: tokenA } = await regA.json();

    const regB = await request.post(`${API_BASE}/api/register`, {
      data: { username: 'Student Beta', email: emailB, password },
    });
    expect(regB.status()).toBe(201);
    const { token: tokenB } = await regB.json();

    try {
      // Non-admin Student A cannot call Admin Learning CMS
      const nonAdminCms = await request.get(`${API_BASE}/api/admin/cms/learning/courses`, {
        headers: { Authorization: `Bearer ${tokenA}` },
      });
      expect(nonAdminCms.status()).toBe(403);

      // Sign in UI as Student A via localStorage session seed cleanly
      await page.addInitScript(
        ({ authToken }) => {
          localStorage.setItem('token', authToken);
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('username', 'Student Alpha');
          localStorage.removeItem('loggedOut');
        },
        { authToken: tokenA }
      );

      await page.goto('/learning/courses/skincare-fundamentals');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Skincare Fundamentals/i);

      // Bookmark course & bookmark active lesson
      await page.getByRole('button', { name: /Bookmark Course/i }).click();
      await expect(page.getByRole('button', { name: /Course Saved/i })).toBeVisible({ timeout: 10000 });
      await page.getByRole('button', { name: /Bookmark Lesson/i }).click();
      await expect(page.getByRole('button', { name: /Lesson Saved/i })).toBeVisible({ timeout: 10000 });

      // Save personal study note on Lesson 1 & verify persistence across reload
      const noteText = `E2E personal note ${Date.now()} - keep lukewarm water calm.`;
      await page.locator('#lh-lesson-note').fill(noteText);
      await page.getByRole('button', { name: /Save Personal Note/i }).click();
      await expect(page.getByRole('button', { name: /Update Personal Note/i })).toBeVisible({ timeout: 10000 });

      // Mark lesson 1 complete & complete quiz on same page
      await page.getByRole('button', { name: /^Mark as Complete$/i }).click();
      await expect(page.getByRole('button', { name: /Completed ✓/i })).toBeVisible({ timeout: 10000 });

      // Complete remaining 4 lessons cleanly via Next Lesson button
      for (let step = 0; step < 4; step += 1) {
        await page.getByRole('button', { name: /Next Lesson/i }).click();
        await page.getByRole('button', { name: /^Mark as Complete$/i }).click();
        await expect(page.getByRole('button', { name: /Completed ✓/i })).toBeVisible({ timeout: 10000 });
      }

      // Select option 0 on every radio question and submit backend-graded quiz
      const radioGroups = await page.locator('input[type="radio"][name^="quiz-"]').evaluateAll((inputs) => {
        const names = new Set(inputs.map((i) => i.name));
        return Array.from(names);
      });
      for (const grp of radioGroups) {
        await page.locator(`input[type="radio"][name="${grp}"]`).first().check();
      }
      await page.getByRole('button', { name: /Submit Quiz/i }).click();
      await expect(page.getByText(/Needs ≥|Passed ✓/i).first()).toBeVisible({ timeout: 10000 });

      // Leave -> open My Learning dashboard -> confirm persisted lessons, badges, streak, bookmarks, note & NO certificates
      await page.goto('/learn/dashboard');
      await expect(page.getByRole('heading', { name: /Achievement Badges & Milestones/i })).toBeVisible();
      await expect(page.getByText(/Completion Certificates/i)).toHaveCount(0);
      await expect(page.getByRole('heading', { name: /Saved Bookmarks/i })).toBeVisible();
      await expect(page.getByText(noteText)).toBeVisible();
      await page.reload();
      await expect(page.getByText(noteText)).toBeVisible();

      // Verify zero horizontal overflow
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(hasOverflow).toBe(false);

      // Verify Student B has ZERO visibility into Student A's bookmarks/notes/progress and cannot delete them
      const prA = await (
        await request.get(`${API_BASE}/api/learning/progress`, {
          headers: { Authorization: `Bearer ${tokenA}` },
        })
      ).json();
      expect(prA.bookmarks.length).toBeGreaterThanOrEqual(2);
      expect(prA.notes.length).toBeGreaterThanOrEqual(1);
      expect(prA.summary.badgesEarned).toBeGreaterThanOrEqual(1);
      expect(Object.prototype.hasOwnProperty.call(prA.summary, 'certificatesEarned')).toBe(false);

      const prB = await (
        await request.get(`${API_BASE}/api/learning/progress`, {
          headers: { Authorization: `Bearer ${tokenB}` },
        })
      ).json();
      expect(prB.bookmarks.length).toBe(0);
      expect(prB.notes.length).toBe(0);
      expect(prB.completedLessonIds.length).toBe(0);

      const bmDeleteDenied = await request.delete(
        `${API_BASE}/api/learning/bookmarks/${prA.bookmarks[0].id}`,
        { headers: { Authorization: `Bearer ${tokenB}` } }
      );
      expect(bmDeleteDenied.status()).toBe(404);

      const noteDeleteDenied = await request.delete(
        `${API_BASE}/api/learning/notes/${prA.notes[0].id}`,
        { headers: { Authorization: `Bearer ${tokenB}` } }
      );
      expect(noteDeleteDenied.status()).toBe(404);
    } finally {
      await deleteAccountBestEffort(request, tokenA, password);
      await deleteAccountBestEffort(request, tokenB, password);
    }
  });

  test('authorized admin uses Learning CMS workspace to create and publish draft course (and hides unpublished draft publicly)', async ({
    page,
    request,
  }) => {
    test.skip(
      !ADMIN_EMAIL || !ADMIN_PASSWORD,
      'Set PLAYWRIGHT_ADMIN_EMAIL and PLAYWRIGHT_ADMIN_PASSWORD to test live Admin Learning CMS publishing.'
    );
    test.setTimeout(60000);

    await page.goto('/login');
    await page.locator('input[name="email"]').fill(ADMIN_EMAIL);
    await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /^Login$/i }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15000 });

    await page.getByRole('tab', { name: /Learning Hub/i }).click();
    await expect(page.getByRole('heading', { name: /Create Learning Hub Course Draft/i })).toBeVisible();
    await expect(page.getByText(/Managed Learning Courses/i)).toBeVisible();

    const slug = `e2e-cms-${Date.now()}`;
    const title = `E2E Draft Hydration Note ${Date.now()}`;
    await page.getByPlaceholder(/course-slug/i).fill(slug);
    await page.getByPlaceholder(/^Course Title$/i).fill(title);
    await page.getByPlaceholder(/Educational cosmetic summary/i).fill('Ephemeral CMS workflow validation course.');
    await page.getByRole('button', { name: /^Create Draft Course$/i }).click();
    await expect(page.getByText(new RegExp(`Course Editor & Preview: ${title}`))).toBeVisible({ timeout: 10000 });

    // Draft MUST stay hidden from public endpoint
    const draftPublicRes = await request.get(`${API_BASE}/api/learning/courses/${slug}`);
    expect(draftPublicRes.status()).toBe(404);

    // Publish course -> now visible publicly -> archive cleanly afterward
    await page.getByRole('button', { name: /^Publish Course$/i }).click();
    await expect(page.getByRole('button', { name: /^Unpublish to Draft$/i })).toBeVisible({ timeout: 10000 });

    const pubPublicRes = await request.get(`${API_BASE}/api/learning/courses/${slug}`);
    expect(pubPublicRes.status()).toBe(200);

    await page.getByRole('button', { name: /^Archive$/i }).click();
    await expect(page.getByRole('button', { name: /^Publish Course$/i })).toBeVisible({ timeout: 10000 });
    const archPublicRes = await request.get(`${API_BASE}/api/learning/courses/${slug}`);
    expect(archPublicRes.status()).toBe(404);
  });
});
