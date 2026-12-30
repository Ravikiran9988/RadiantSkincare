/* global process */
import { test, expect } from '@playwright/test';

const API_BASE = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:5000';
const ADMIN_EMAIL = process.env.PLAYWRIGHT_ADMIN_EMAIL || '';
const ADMIN_PASSWORD = process.env.PLAYWRIGHT_ADMIN_PASSWORD || '';

test.describe('Admin RBAC isolation and operational governance console', () => {
  test('ordinary registered user is denied /admin console UI and 403-blocked on admin APIs', async ({
    page,
    request,
  }) => {
    const email = `e2e.nonadmin.${Date.now()}.${Math.floor(Math.random() * 10000)}@example.com`;
    const password = 'NonAdminUser!2026';

    const regRes = await request.post(`${API_BASE}/api/register`, {
      data: { username: 'Ordinary E2E User', email, password },
    });
    expect(regRes.status()).toBe(201);
    const { token } = await regRes.json();

    try {
      for (const adminEp of [
        '/api/admin/dashboard',
        '/api/admin/me/permissions',
        '/api/admin/cms/content',
        '/api/admin/governance/dashboard',
        '/api/admin/users',
      ]) {
        const apiRes = await request.get(`${API_BASE}${adminEp}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        expect(apiRes.status()).toBe(403);
      }

      await page.addInitScript(
        ({ authToken }) => {
          localStorage.setItem('token', authToken);
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('username', 'Ordinary E2E User');
          localStorage.removeItem('loggedOut');
        },
        { authToken: token }
      );

      await page.goto('/admin');
      await expect(page.getByRole('heading', { level: 1, name: /Admin Access Restricted/i })).toBeVisible();
      await expect(page.getByRole('alert')).toBeVisible();
      await expect(page.getByRole('heading', { name: /Operational Admin Console/i })).toHaveCount(0);
    } finally {
      await request
        .delete(`${API_BASE}/api/user/account`, {
          headers: { Authorization: `Bearer ${token}` },
          data: { currentPassword: password },
        })
        .catch(() => {});
    }
  });

  test('authenticated administrator reaches /admin console and switches operational, CMS, and audit views', async ({
    page,
  }) => {
    test.skip(
      !ADMIN_EMAIL || !ADMIN_PASSWORD,
      'Set PLAYWRIGHT_ADMIN_EMAIL and PLAYWRIGHT_ADMIN_PASSWORD (e.g., via Backend/scripts/bootstrapSuperAdmin.js) to verify Admin Console E2E.'
    );
    test.setTimeout(60000);

    await page.goto('/login');
    await page.locator('input[name="email"]').fill(ADMIN_EMAIL);
    await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /^Login$/i }).click();

    await expect(page).toHaveURL(/\/admin$/, { timeout: 15000 });
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Operational Admin Console/i);
    await expect(page.getByRole('heading', { level: 2, name: /Operational Overview/i })).toBeVisible();

    await page.getByRole('tab', { name: /CMS Content/i }).click();
    await expect(page.locator('#main-content')).toBeVisible();

    await page.getByRole('tab', { name: /Audit Explorer/i }).click();
    await expect(page.locator('#main-content')).toBeVisible();
  });
});
