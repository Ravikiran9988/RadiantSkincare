import { test, expect } from '@playwright/test';

test.describe('Public routes, two-role navbar (Sign In / Sign Up), footer & 404', () => {
  test('landing page loads with preserved brand identity and separate Sign In / Sign Up buttons', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Care made simple/i);
    await expect(page.getByText(/Glow with AI/i).first()).toBeVisible();
    const navbar = page.locator('header.navbar');
    const mobileMenuToggle = navbar.getByRole('button', { name: 'Open navigation menu' });
    if (await mobileMenuToggle.isVisible()) {
      await mobileMenuToggle.click();
      await expect(navbar.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute('aria-expanded', 'true');
    }
    await expect(navbar.getByRole('link', { name: 'Sign In' })).toBeVisible();
    await expect(navbar.getByRole('link', { name: 'Sign Up' })).toBeVisible();
    await expect(page.locator('footer[data-footer-variant="public"]')).toBeVisible();
  });

  test('public navbar displays expected destinations in exact order', async ({ page }) => {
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
  });

  test('removed guest routes display the friendly 404 Not Found page', async ({ page }) => {
    for (const removed of ['/guest', '/guest/dashboard', '/this-route-does-not-exist-404']) {
      await page.goto(removed);
      await expect(page.getByRole('heading', { name: /couldn't find that page/i })).toBeVisible();
    }
  });

  test('public module and assessment pages survive direct navigation and refresh', async ({ page }) => {
    for (const path of ['/skin/assessment', '/haircare/assessment', '/products', '/ingredients', '/learn', '/about', '/login', '/register']) {
      await page.goto(path);
      await page.reload();
      await expect(page.locator('#main-content')).toBeVisible();
    }
  });

  test('legacy overview URLs redirect via dashboards to Sign In when unauthenticated', async ({ page }) => {
    await page.goto('/skin');
    await expect(page).toHaveURL(/\/login/);
    await page.goto('/haircare/overview');
    await expect(page).toHaveURL(/\/login/);
  });
});
