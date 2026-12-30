/* global process */
import { test, expect } from '@playwright/test';

const API_BASE = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:5000';

const PUBLIC_A11Y_ROUTES = [
  '/',
  '/products',
  '/ingredients',
  '/learn',
  '/about',
  '/privacy',
  '/terms',
  '/login',
  '/register',
];

async function assertPageAccessibilityAndLayout(page) {
  await expect(page.locator('a.skip-link[href="#main-content"]')).toHaveCount(1);
  await expect(page.locator('header.navbar')).toBeVisible();
  await expect(page.locator('nav[aria-label="Primary navigation"]')).toBeVisible();
  await expect(page.locator('main#main-content')).toBeVisible();
  await expect(page.locator('footer')).toBeVisible();

  const h1Count = await page.locator('main h1').count();
  expect(h1Count).toBe(1);

  const audit = await page.evaluate(() => {
    const isVisible = (el) => {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };

    const getAccessibleName = (el) => {
      const ariaLabel = el.getAttribute('aria-label');
      if (ariaLabel && ariaLabel.trim()) return ariaLabel.trim();

      const labelledBy = el.getAttribute('aria-labelledby');
      if (labelledBy) {
        const text = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent || '')
          .join(' ')
          .trim();
        if (text) return text;
      }

      if (el.id) {
        const label = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
        if (label?.textContent?.trim()) return label.textContent.trim();
      }

      const wrappedLabel = el.closest('label');
      if (wrappedLabel?.textContent?.trim()) return wrappedLabel.textContent.trim();

      const title = el.getAttribute('title');
      if (title && title.trim()) return title.trim();

      const text = (el.innerText || el.textContent || '').trim();
      if (text) return text;

      const img = el.querySelector('img[alt]');
      if (img?.getAttribute('alt')?.trim()) return img.getAttribute('alt').trim();

      return '';
    };

    const unnamedControls = [];
    const controls = Array.from(
      document.querySelectorAll('button, a[href], input:not([type="hidden"]), select, textarea')
    );

    for (const el of controls) {
      if (!isVisible(el)) continue;
      if (el.getAttribute('aria-hidden') === 'true') continue;
      // Only check interactive navigation/main/footer controls
      const name = getAccessibleName(el);
      if (!name) {
        unnamedControls.push({
          tag: el.tagName.toLowerCase(),
          className: el.className || '',
          id: el.id || '',
          type: el.getAttribute('type') || '',
        });
      }
    }

    const overflowPx = Math.round(document.documentElement.scrollWidth - window.innerWidth);
    return { unnamedControls, overflowPx };
  });

  expect(audit.unnamedControls).toEqual([]);
  expect(audit.overflowPx).toBeLessThanOrEqual(2);
}

test.describe('Accessibility landmarks, control names, modal focus & responsive overflow', () => {
  test('public routes maintain WCAG landmarks, accessible control names, and zero horizontal overflow', async ({
    page,
  }) => {
    test.setTimeout(90000);
    for (const route of PUBLIC_A11Y_ROUTES) {
      await page.goto(route);
      await assertPageAccessibilityAndLayout(page);
    }
  });

  test('Modal focus trap, Escape closing, and accessible button semantics work cleanly on /products', async ({
    page,
  }) => {
    await page.goto('/products');
    const quickViewBtn = page.getByRole('button', { name: 'Quick View' }).first();
    await expect(quickViewBtn).toBeVisible({ timeout: 15000 });
    await quickViewBtn.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');

    // Close button inside modal receives initial focus; Tab stays contained inside dialog
    await page.keyboard.press('Tab');
    const focusStayedInDialog = await page.evaluate(() => {
      const modal = document.querySelector('[role="dialog"]');
      return Boolean(modal && modal.contains(document.activeElement));
    });
    expect(focusStayedInDialog).toBe(true);

    // Escape closes dialog and restores focus back to trigger button
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    const focusRestored = await page.evaluate(
      () => document.activeElement?.textContent?.includes('Quick View') || false
    );
    expect(focusRestored).toBe(true);
  });

  test('authenticated dashboards, routine builder, journal, and profile pass a11y & layout checks', async ({
    page,
    request,
  }) => {
    test.setTimeout(90000);
    const email = `e2e.a11y.${Date.now()}.${Math.floor(Math.random() * 10000)}@example.com`;
    const password = 'E2EA11yPassword!2026';

    const regRes = await request.post(`${API_BASE}/api/register`, {
      data: { username: 'E2E A11y Checker', email, password },
    });
    expect(regRes.status()).toBe(201);
    const regBody = await regRes.json();
    const token = regBody.token;

    try {
      await page.addInitScript(
        ({ authToken, userName }) => {
          localStorage.setItem('token', authToken);
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('username', userName);
          localStorage.removeItem('loggedOut');
        },
        { authToken: token, userName: 'E2E A11y Checker' }
      );

      for (const route of ['/dashboard', '/skin/dashboard', '/haircare/dashboard', '/routines', '/journal', '/profile']) {
        await page.goto(route);
        await assertPageAccessibilityAndLayout(page);
      }
    } finally {
      await request
        .delete(`${API_BASE}/api/user/account`, {
          headers: { Authorization: `Bearer ${token}` },
          data: { currentPassword: password },
        })
        .catch(() => {});
    }
  });
});
