# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public\public-routes.spec.js >> Public routes, two-role navbar (Sign In / Sign Up), footer & 404 >> public module and education pages survive direct navigation and refresh
- Location: e2e\public\public-routes.spec.js:40:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toBeVisible() failed

Locator: locator('#main-content')
Expected: visible
Error: Test timeout of 30000ms exceeded.

Call log:
  - Expect "toBeVisible" locator('#main-content') with timeout 5000ms
  - waiting for locator('#main-content')

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Public routes, two-role navbar (Sign In / Sign Up), footer & 404', () => {
  4  |   test('landing page loads with preserved brand identity and separate Sign In / Sign Up buttons', async ({ page }) => {
  5  |     await page.goto('/');
  6  |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Care made simple/i);
  7  |     await expect(page.getByText(/Glow with AI/i).first()).toBeVisible();
  8  |     const navbar = page.locator('header.navbar');
  9  |     const mobileMenuToggle = navbar.getByRole('button', { name: 'Open navigation menu' });
  10 |     if (await mobileMenuToggle.isVisible()) {
  11 |       await mobileMenuToggle.click();
  12 |       await expect(navbar.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute('aria-expanded', 'true');
  13 |     }
  14 |     await expect(navbar.getByRole('link', { name: 'Sign In' })).toBeVisible();
  15 |     await expect(navbar.getByRole('link', { name: 'Sign Up' })).toBeVisible();
  16 |     await expect(page.locator('footer[data-footer-variant="public"]')).toBeVisible();
  17 |   });
  18 | 
  19 |   test('public navbar displays expected destinations in exact order', async ({ page }) => {
  20 |     await page.goto('/');
  21 |     const links = page.locator('header.navbar .nav-main-links a');
  22 |     await expect(links).toHaveText([
  23 |       'Home',
  24 |       'Skin Care',
  25 |       'Hair Care',
  26 |       'Products',
  27 |       'Ingredients',
  28 |       'Learn',
  29 |       'About',
  30 |     ]);
  31 |   });
  32 | 
  33 |   test('removed guest and legacy role routes display the friendly 404 Not Found page', async ({ page }) => {
  34 |     for (const removed of ['/guest', '/guest/dashboard', '/super-admin', '/this-route-does-not-exist-404']) {
  35 |       await page.goto(removed);
  36 |       await expect(page.getByRole('heading', { name: /couldn't find that page/i })).toBeVisible();
  37 |     }
  38 |   });
  39 | 
  40 |   test('public module and education pages survive direct navigation and refresh', async ({ page }) => {
  41 |     for (const path of ['/products', '/ingredients', '/learn', '/haircare', '/about', '/privacy', '/terms', '/login', '/register']) {
  42 |       await page.goto(path);
  43 |       await page.reload();
> 44 |       await expect(page.locator('#main-content')).toBeVisible();
     |                                                   ^ Error: expect(locator).toBeVisible() failed
  45 |     }
  46 |   });
  47 | 
  48 |   test('legacy overview and explorer URLs redirect cleanly', async ({ page }) => {
  49 |     await page.goto('/skin');
  50 |     await expect(page).toHaveURL(/\/login/);
  51 |     await page.goto('/haircare/overview');
  52 |     await expect(page).toHaveURL(/\/login/);
  53 |     await page.goto('/intelligence?tab=explorer');
  54 |     await expect(page).toHaveURL(/\/products$/);
  55 |     await page.goto('/privacy-policy');
  56 |     await expect(page).toHaveURL(/\/privacy$/);
  57 |     await page.goto('/terms-of-service');
  58 |     await expect(page).toHaveURL(/\/terms$/);
  59 |   });
  60 | 
  61 |   test('privacy policy and terms of use pages are linked in footer and render cleanly', async ({ page }) => {
  62 |     await page.goto('/');
  63 |     const footer = page.locator('footer[data-footer-variant="public"]');
  64 |     await footer.getByRole('link', { name: 'Privacy Policy' }).click();
  65 |     await expect(page).toHaveURL(/\/privacy$/);
  66 |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Privacy Policy/i);
  67 |     await page.locator('footer').getByRole('link', { name: 'Terms of Use' }).click();
  68 |     await expect(page).toHaveURL(/\/terms$/);
  69 |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Terms of Use/i);
  70 |   });
  71 | 
  72 |   test('canonical /products explorer supports unified Hair Care domain filtering', async ({ page }) => {
  73 |     await page.goto('/products?domain=haircare');
  74 |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Your Products, Your Routine/i);
  75 |     await expect(page.getByText(/Hair Care \(27\)/i)).toBeVisible();
  76 |   });
  77 | });
  78 | 
```