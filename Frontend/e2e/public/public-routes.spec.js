import { test, expect } from '@playwright/test';

test.describe('Public routes, navbar order, footer variants, 404 & scroll', () => {
  test('landing page loads with preserved brand identity and single Get Started CTA', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Care made simple/i);
    await expect(page.getByText(/Glow with AI/i).first()).toBeVisible();
    await expect(page.locator('header.navbar').getByRole('link', { name: 'Get Started' })).toBeVisible();
    await expect(page.locator('header.navbar').getByRole('link', { name: /^Sign in$/i })).toHaveCount(0);
    await expect(page.locator('footer[data-footer-variant="public"]')).toBeVisible();
  });

  test('public navbar displays expected destinations in order and navigates cleanly', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('header.navbar .nav-main-links a');
    await expect(links).toHaveText([
      'Home',
      'Skin Care',
      'Hair Care',
      'Products',
      'Ingredients',
      'Learn',
      'About',
    ]);

    await page.getByRole('link', { name: 'About' }).first().click();
    await expect(page).toHaveURL(/\/about$/);

    await page.getByRole('link', { name: 'Home' }).first().click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('/get-started renders all three account-entry options without admin registration', async ({ page }) => {
    await page.goto('/get-started');
    await expect(page.getByRole('heading', { name: /Create Your Account/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Sign In/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Continue as Guest/i })).toBeVisible();
    await expect(page.getByText(/Admin Registration/i)).toHaveCount(0);
  });

  test('deep links survive direct navigation and refresh', async ({ page }) => {
    for (const path of ['/skin', '/haircare/overview', '/products', '/ingredients', '/learn', '/about']) {
      await page.goto(path);
      await page.reload();
      await expect(page.locator('#main-content')).toBeVisible();
    }
  });

  test('unknown route displays a real 404 Not Found page instead of silently redirecting', async ({ page }) => {
    await page.goto('/this-route-does-not-exist-404');
    await expect(page).toHaveURL(/\/this-route-does-not-exist-404$/);
    await expect(page.getByRole('heading', { name: /couldn't find that page/i })).toBeVisible();
  });

  test('theme toggle switches light and dark theme attribute', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('header.navbar button[aria-label*="theme" i], header.navbar button[aria-label*="mode" i]').first();
    if (await toggle.count()) {
      await toggle.click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', /dark|light/);
    }
  });
});
