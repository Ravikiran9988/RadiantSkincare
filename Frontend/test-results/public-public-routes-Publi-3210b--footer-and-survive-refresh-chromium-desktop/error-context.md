# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public\public-routes.spec.js >> Public routes, two-role navbar (Sign In / Sign Up), footer & 404 >> privacy policy and terms of use pages are linked in footer and survive refresh
- Location: e2e\public\public-routes.spec.js:63:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.goto: Test timeout of 30000ms exceeded.
Call log:
  - navigating to "http://localhost:5173/", waiting until "load"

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
  41 |     test.setTimeout(60000);
  42 |     for (const path of ['/products', '/ingredients', '/learn', '/haircare', '/about', '/login', '/register']) {
  43 |       await page.goto(path);
  44 |       await page.reload();
  45 |       await expect(page.locator('#main-content')).toBeVisible();
  46 |     }
  47 |   });
  48 | 
  49 |   test('legacy overview and explorer URLs redirect cleanly', async ({ page }) => {
  50 |     test.setTimeout(45000);
  51 |     await page.goto('/skin');
  52 |     await expect(page).toHaveURL(/\/login/);
  53 |     await page.goto('/haircare/overview');
  54 |     await expect(page).toHaveURL(/\/login/);
  55 |     await page.goto('/intelligence?tab=explorer');
  56 |     await expect(page).toHaveURL(/\/products$/);
  57 |     await page.goto('/privacy-policy');
  58 |     await expect(page).toHaveURL(/\/privacy$/);
  59 |     await page.goto('/terms-of-service');
  60 |     await expect(page).toHaveURL(/\/terms$/);
  61 |   });
  62 | 
  63 |   test('privacy policy and terms of use pages are linked in footer and survive refresh', async ({ page }) => {
> 64 |     await page.goto('/');
     |                ^ Error: page.goto: Test timeout of 30000ms exceeded.
  65 |     const footer = page.locator('footer[data-footer-variant="public"]');
  66 |     await footer.getByRole('link', { name: 'Privacy Policy' }).click();
  67 |     await expect(page).toHaveURL(/\/privacy$/);
  68 |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Privacy Policy/i);
  69 |     await page.reload();
  70 |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Privacy Policy/i);
  71 |     await page.locator('footer').getByRole('link', { name: 'Terms of Use' }).click();
  72 |     await expect(page).toHaveURL(/\/terms$/);
  73 |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Terms of Use/i);
  74 |     await page.reload();
  75 |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Terms of Use/i);
  76 |   });
  77 | 
  78 |   test('canonical /products explorer supports unified Hair Care domain filtering', async ({ page }) => {
  79 |     await page.goto('/products?domain=haircare');
  80 |     await expect(page.getByRole('heading', { level: 1 })).toContainText(/Your Products, Your Routine/i);
  81 |     await expect(page.getByText(/Hair Care \(27\)/i)).toBeVisible();
  82 |   });
  83 | });
  84 | 
```