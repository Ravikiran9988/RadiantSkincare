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

  test('removed guest and legacy role routes display the friendly 404 Not Found page', async ({ page }) => {
    for (const removed of ['/guest', '/guest/dashboard', '/super-admin', '/this-route-does-not-exist-404']) {
      await page.goto(removed);
      await expect(page.getByRole('heading', { name: /couldn't find that page/i })).toBeVisible();
    }
  });

  test('public module and education pages survive direct navigation and refresh', async ({ page }) => {
    test.setTimeout(60000);
    for (const path of ['/products', '/ingredients', '/learn', '/haircare', '/about', '/login', '/register']) {
      await page.goto(path);
      await page.reload();
      await expect(page.locator('#main-content')).toBeVisible();
    }
  });

  test('legacy overview and explorer URLs redirect cleanly', async ({ page }) => {
    test.setTimeout(45000);
    await page.goto('/skin');
    await expect(page).toHaveURL(/\/login/);
    await page.goto('/haircare/overview');
    await expect(page).toHaveURL(/\/login/);
    await page.goto('/intelligence?tab=explorer');
    await expect(page).toHaveURL(/\/products$/);
    await page.goto('/privacy-policy');
    await expect(page).toHaveURL(/\/privacy$/);
    await page.goto('/terms-of-service');
    await expect(page).toHaveURL(/\/terms$/);
  });

  test('privacy policy and terms of use pages are linked in footer and survive refresh', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer[data-footer-variant="public"]');
    await footer.getByRole('link', { name: 'Privacy Policy' }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Privacy Policy/i);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Privacy Policy/i);
    await page.locator('footer').getByRole('link', { name: 'Terms of Use' }).click();
    await expect(page).toHaveURL(/\/terms$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Terms of Use/i);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Terms of Use/i);
  });

  test('canonical /products explorer supports unified Hair Care domain filtering', async ({ page }) => {
    await page.goto('/products?domain=haircare');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Your Products, Your Routine/i);
    await expect(page.getByText(/Hair Care \(27\)/i)).toBeVisible();
  });
});
