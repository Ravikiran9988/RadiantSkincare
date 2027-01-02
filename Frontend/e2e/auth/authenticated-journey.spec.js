/* global process */
import { test, expect } from '@playwright/test';

const API_BASE = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:5000';

function uniqueEmail(prefix = 'e2e.user') {
  const rand = Math.floor(Math.random() * 100000);
  return `${prefix}.${Date.now()}.${rand}@example.com`;
}

async function deleteAccountBestEffort(request, token, currentPassword) {
  if (!token) return;
  try {
    await request.delete(`${API_BASE}/api/user/account`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { currentPassword },
    });
  } catch {
    // Best-effort teardown
  }
}

test.describe('Authenticated user end-to-end journey', () => {
  test('registers via UI, completes manual skin & hair assessments, explores protected modules, signs out & cleans up', async ({
    page,
    request,
  }) => {
    test.setTimeout(90000);

    const email = uniqueEmail('e2e.journey');
    const password = 'E2EPassword!2026';
    const fullName = 'E2E Skin Care Tester';
    let capturedToken = '';

    try {
      // 1. Register cleanly through UI -> auto-redirect to /dashboard
      await page.goto('/register');
      await page.locator('#reg-name').fill(fullName);
      await page.locator('#reg-email').fill(email);
      await page.locator('#reg-password').fill(password);
      await page.locator('#reg-confirm').fill(password);
      await page.getByRole('button', { name: /Create Account/i }).click();

      await expect(page).toHaveURL(/\/dashboard$/, { timeout: 15000 });
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('.dashboard-welcome-title')).toContainText(fullName);

      // Each feature category is selectable; walking the categories exposes every user destination exactly once.
      const moduleTabs = page.locator('.dashboard-module-tab');
      await expect(moduleTabs).toHaveCount(8);
      const expectedDashboardLinks = [
        '/skin/dashboard',
        '/skin/assessment',
        '/skin/assessment/manual',
        '/skincare-plan',
        '/haircare',
        '/haircare?tab=assessment',
        '/haircare?tab=profile',
        '/haircare?tab=recommendations',
        '/haircare/assessment',
        '/haircare/assessment/manual',
        '/haircare/dashboard',
        '/haircare-plan',
        '/assistant',
        '/assistant?mode=skin',
        '/assistant?mode=hair',
        '/ai-consultation',
        '/products',
        '/ingredients',
        '/ingredients?tab=analyzer',
        '/ingredients?tab=compatibility',
        '/ingredients?tab=compare',
        '/ingredients?tab=saved',
        '/discover?tab=ingredients',
        '/intelligence?tab=compatibility',
        '/intelligence?tab=analyzer',
        '/intelligence?tab=compare',
        '/intelligence?tab=saved',
        '/discover',
        '/discover?tab=tips',
        '/discover?tab=collections',
        '/discover?tab=challenges',
        '/discover?tab=achievements',
        '/discover?tab=saved',
        '/learn',
        '/learn?tab=paths',
        '/learn?tab=browse',
        '/learn?tab=flashcards',
        '/learn?tab=revision',
        '/learn?tab=quizzes',
        '/learn/dashboard',
        '/routines',
        '/routines?tab=builder',
        '/routines?tab=templates',
        '/routines?tab=calendar',
        '/routines?tab=patch',
        '/routines?tab=reminders',
        '/shelf',
        '/planner',
        '/journal',
        '/journal?tab=checkin',
        '/journal?tab=goals',
        '/journal?tab=experiences',
        '/progress',
        '/care-tools',
        '/notifications',
        '/profile',
        '/onboarding',
      ];
      const actualDashboardLinks = [];
      for (let index = 0; index < await moduleTabs.count(); index += 1) {
        const tab = moduleTabs.nth(index);
        const category = await tab.getAttribute('data-module-tab');
        await tab.click();
        await expect(tab).toHaveAttribute('aria-pressed', 'true');
        const categoryLinks = await page.locator('.dashboard-module-link[href]').evaluateAll((links) =>
          links.map((link) => {
            const url = new URL(link.href);
            return url.pathname + url.search;
          })
        );
        actualDashboardLinks.push(...categoryLinks);

        if (category === 'AI Tools') {
          await expect(page.locator('.dashboard-module-link--disabled')).toContainText(/AI Hair Detection/);
          await expect(page.locator('.dashboard-module-link--disabled')).toContainText(/Coming soon/i);
        }
        if (category === 'Account & Setup') {
          await expect(page.locator('.dashboard-module-link[href="/admin"]')).toHaveCount(0);
        }
      }
      expect(new Set(actualDashboardLinks).size).toBe(actualDashboardLinks.length);
      expect(actualDashboardLinks).toHaveLength(expectedDashboardLinks.length);
      for (const href of expectedDashboardLinks) {
        expect(actualDashboardLinks).toContain(href);
      }
      await page.locator('.dashboard-module-tab[data-module-tab="Skin Care"]').click();

      // Hair Intelligence exposes directly linkable education, assessment, profile and recommendation views.
      await page.goto('/haircare?tab=recommendations');
      await expect(page.getByRole('button', { name: 'Recommendations' })).toHaveAttribute('aria-pressed', 'true');
      await page.goto('/dashboard');

      // Dashboard welcome typography and module layout stay compact at desktop and mobile sizes.
      await page.setViewportSize({ width: 1440, height: 900 });
      const desktopDashboardLayout = await page.evaluate(() => {
        const tabs = document.querySelector('.dashboard-module-tabs');
        return {
          welcomeFontSize: parseFloat(getComputedStyle(document.querySelector('.dashboard-welcome-title')).fontSize),
          moduleColumns: getComputedStyle(document.querySelector('.dashboard-module-list')).gridTemplateColumns.split(' ').length,
          categoryCount: document.querySelectorAll('.dashboard-module-tab').length,
          categoryColumns: getComputedStyle(tabs).gridTemplateColumns.split(' ').length,
          categoryTabsScrollable: tabs.scrollWidth > tabs.clientWidth,
        };
      });
      expect(desktopDashboardLayout.welcomeFontSize).toBeLessThanOrEqual(30);
      expect(desktopDashboardLayout.moduleColumns).toBe(3);
      expect(desktopDashboardLayout.categoryCount).toBe(8);
      expect(desktopDashboardLayout.categoryColumns).toBe(4);
      expect(desktopDashboardLayout.categoryTabsScrollable).toBe(false);

      await page.setViewportSize({ width: 820, height: 900 });
      const tabletDashboardLayout = await page.evaluate(() => {
        const tabs = document.querySelector('.dashboard-module-tabs');
        return {
          columns: getComputedStyle(tabs).gridTemplateColumns.split(' ').length,
          rows: getComputedStyle(tabs).gridTemplateRows.split(' ').length,
          horizontallyScrollable: tabs.scrollWidth > tabs.clientWidth,
        };
      });
      expect(tabletDashboardLayout.columns).toBe(4);
      expect(tabletDashboardLayout.rows).toBe(2);
      expect(tabletDashboardLayout.horizontallyScrollable).toBe(false);

      await page.setViewportSize({ width: 390, height: 844 });
      const mobileDashboardLayout = await page.evaluate(() => {
        const tabs = document.querySelector('.dashboard-module-tabs');
        return {
          welcomeFontSize: parseFloat(getComputedStyle(document.querySelector('.dashboard-welcome-title')).fontSize),
          moduleColumns: getComputedStyle(document.querySelector('.dashboard-module-list')).gridTemplateColumns.split(' ').length,
          categoryTabsScrollable: tabs.scrollWidth > tabs.clientWidth,
          pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
          primaryColumns: getComputedStyle(document.querySelector('.dashboard-primary-workspaces')).gridTemplateColumns.split(' ').length,
        };
      });
      expect(mobileDashboardLayout.welcomeFontSize).toBeLessThanOrEqual(23);
      expect(mobileDashboardLayout.moduleColumns).toBe(1);
      expect(mobileDashboardLayout.categoryTabsScrollable).toBe(true);
      expect(mobileDashboardLayout.pageOverflow).toBe(false);
      expect(mobileDashboardLayout.primaryColumns).toBe(1);
      await page.setViewportSize({ width: 1440, height: 900 });

      capturedToken = await page.evaluate(() => localStorage.getItem('token') || '');
      expect(capturedToken.length).toBeGreaterThan(20);

      // Authenticated navbar exposes Notifications and account avatar menu
      const header = page.locator('header.navbar');
      const mobileToggle = header.getByRole('button', { name: 'Open navigation menu' });
      if (await mobileToggle.isVisible()) {
        await mobileToggle.click();
      }
      await expect(header.getByRole('link', { name: /^Notifications/i })).toBeVisible();
      const accountBtn = header.getByRole('button', { name: /account menu/i });
      await expect(accountBtn).toBeVisible();

      // 2. Complete guided Manual Skin Assessment & persist to profile
      await page.goto('/skin/dashboard');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Your Skin, Your Care/i);

      await page.goto('/skin/assessment/manual');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Wash-and-Wait Skin Assessment/i);
      await page.getByRole('button', { name: /I'm Ready/i }).click();
      await page.getByRole('button', { name: /^Continue/i }).click();
      await page.getByRole('button', { name: /^Continue/i }).click();
      await page.locator('select').nth(0).selectOption('comfortable');
      await page.getByRole('button', { name: /^Continue/i }).click();
      await page.getByRole('button', { name: /^Redness$/i }).click();
      await page.getByRole('button', { name: /^View Result/i }).click();
      await expect(page.getByRole('heading', { name: /Suggested Skin Type:/i })).toBeVisible();
      await page.getByRole('button', { name: /Confirm & Save to Profile/i }).click();
      await expect(page.getByRole('button', { name: /Saved to History/i })).toBeVisible({ timeout: 15000 });

      // 3. Complete guided Manual Hair Assessment & persist Hair Profile
      await page.goto('/haircare/dashboard');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Your Hair/i);

      await page.goto('/haircare/assessment/manual');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Discover Your Hair Characteristics/i);
      await page.locator('input[name="curlPattern"][value="Wavy"], label:has-text("Type 2")').first().click();
      await page.getByRole('button', { name: /^Continue/i }).click();
      await page.getByRole('button', { name: /^Continue/i }).click();
      await page.getByRole('button', { name: /^Continue/i }).click();
      await page.getByRole('button', { name: /^Continue/i }).click();
      await page.getByRole('button', { name: /Review & Confirm/i }).click();
      await page.getByRole('button', { name: /Confirm & Save Hair Profile/i }).click();
      await expect(page).toHaveURL(/\/haircare\/dashboard$/, { timeout: 15000 });

      // 4. Verify core protected personal workspaces render cleanly
      for (const route of ['/routines', '/shelf', '/planner', '/journal', '/assistant', '/notifications', '/profile']) {
        await page.goto(route);
        await expect(page.locator('#main-content')).toBeVisible();
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      }

      // 5. Sign out via avatar account menu and verify protected route guard re-engages
      if (await mobileToggle.isVisible()) {
        const isExpanded = await mobileToggle.getAttribute('aria-expanded');
        if (isExpanded !== 'true') {
          await mobileToggle.click();
        }
      }
      await header.getByRole('button', { name: /account menu/i }).click();
      await page.getByRole('menuitem', { name: /^Sign out$/i }).click();
      await expect(page).toHaveURL(/\/($|login)/, { timeout: 15000 });

      await page.goto('/dashboard');
      await expect(page).toHaveURL(/\/login/);
    } finally {
      await deleteAccountBestEffort(request, capturedToken, password);
    }
  });
});
