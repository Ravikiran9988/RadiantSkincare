/* global process */
import { test, expect } from '@playwright/test';

const API_BASE = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:5000';

test.describe('Authentication, guest isolation & backend 404 guards', () => {
  test('protected frontend routes redirect unauthenticated visitors', async ({ page }) => {
    for (const path of [
      '/dashboard',
      '/skin/assessment',
      '/skin/assessment/manual',
      '/haircare/assessment',
      '/haircare/assessment/manual',
      '/assistant',
      '/routines',
      '/shelf',
      '/planner',
      '/journal',
      '/progress',
      '/admin',
    ]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login|\/get-started|\/$/);
    }
  });

  test('unknown or disabled guest endpoints return 404 JSON', async ({ request }) => {
    const res = await request.get(`${API_BASE}/api/does-not-exist-route`);
    expect(res.status()).toBe(404);
    const contentType = res.headers()['content-type'] || '';
    expect(contentType).toContain('application/json');

    const guestAssistantRes = await request.post(`${API_BASE}/api/assistant/guest-chat`, {
      data: { message: 'hello' },
    });
    expect(guestAssistantRes.status()).toBe(404);

    const hairPreviewRes = await request.post(`${API_BASE}/api/haircare/assessment/preview`, {
      data: { answers: {} },
    });
    expect(hairPreviewRes.status()).toBe(401);
  });

  test('protected personal APIs reject unauthenticated requests with 401', async ({ request }) => {
    for (const ep of [
      '/api/dashboard/data',
      '/api/routine-hub/routines',
      '/api/journal-hub/entries',
      '/api/learning/progress',
      '/api/admin/dashboard',
    ]) {
      const res = await request.get(`${API_BASE}${ep}`);
      expect(res.status()).toBe(401);
    }
  });

  test('public learning course API strips quiz answer keys', async ({ request }) => {
    const res = await request.get(`${API_BASE}/api/learning/courses/skincare-fundamentals`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    const leaked = (body.quizzes || []).some((q) =>
      (q.questions || []).some((qq) => Object.prototype.hasOwnProperty.call(qq, 'correctOptionIndex'))
    );
    expect(leaked).toBe(false);
  });
});
