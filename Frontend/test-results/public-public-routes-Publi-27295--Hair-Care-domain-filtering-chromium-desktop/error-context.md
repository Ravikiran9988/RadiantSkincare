# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public\public-routes.spec.js >> Public routes, two-role navbar (Sign In / Sign Up), footer & 404 >> canonical /products explorer supports unified Hair Care domain filtering
- Location: e2e\public\public-routes.spec.js:78:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/Hair Care \(27\)/i)
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/Hair Care \(27\)/i) with timeout 5000ms
  - waiting for getByText(/Hair Care \(27\)/i)

```

```yaml
- link "Skip to main content":
  - /url: "#main-content"
- banner:
  - navigation "Primary navigation":
    - link "Radiant Skincare - Home":
      - /url: /
      - text: Radiant Skincare
    - link "Home":
      - /url: /
    - link "Skin Care":
      - /url: /skin/dashboard
    - link "Hair Care":
      - /url: /haircare/dashboard
    - link "Products":
      - /url: /products
    - link "Ingredients":
      - /url: /ingredients
    - link "Learn":
      - /url: /learn
    - link "About":
      - /url: /about
    - link "Sign In":
      - /url: /login
    - link "Sign Up":
      - /url: /register
- main:
  - navigation "Breadcrumb":
    - list:
      - listitem:
        - link "Home":
          - /url: /
      - listitem: Products
  - text: Canonical Product Explorer · — formulations
  - heading "Your Products, Your Routine" [level=1]
  - paragraph: One unified skincare & haircare reference catalogue synced with Product Intelligence — non-branded formulation references, never a store.
  - link "Ingredient Analyzer":
    - /url: /ingredients
  - link "Compatibility Checker":
    - /url: /intelligence?tab=compatibility
  - link "Compare Formulations":
    - /url: /intelligence?tab=compare
  - region "Filter and match products":
    - heading "Filter & Explore Unified Formulations" [level=2]
    - paragraph: Showing 0 of 0 formulations matching your filters
    - button "Beginner Essentials"
    - button "Fragrance-Free Claimed"
    - button "Clear all filters"
    - group "Product domain":
      - text: Domain
      - button "All (—)"
      - button "Skin Care (—)"
      - button "Hair Care (—)" [pressed]
    - text: Search products or ingredients
    - searchbox "Search products or ingredients"
    - text: Category
    - combobox "Category":
      - option "All Categories" [selected]
    - text: Hair type
    - combobox "Hair type":
      - option "Any hair type" [selected]
      - option "Straight"
      - option "Wavy"
      - option "Curly"
      - option "Coily"
    - text: Hair porosity
    - combobox "Hair porosity":
      - option "Any porosity" [selected]
      - option "Low"
      - option "Medium"
      - option "High"
    - text: Scalp profile
    - combobox "Scalp profile":
      - option "Any scalp profile" [selected]
      - option "Oily"
      - option "Dry"
      - option "Balanced"
      - option "Combination"
      - option "Sensitive"
  - region:
    - alert: Unable to load the unified product catalogue right now.
    - button "Retry Loading Catalogue"
  - region "Advanced Product & Ingredient Tools":
    - heading "Advanced Product & Ingredient Tools" [level=2]
    - paragraph: Inspect ingredient lists, evaluate compatibility rules, compare formulas side by side, or track products on your shelf.
    - link "Ingredient Analyzer Paste any INCI list to decode cosmetic functions.":
      - /url: /ingredients
      - strong: Ingredient Analyzer
      - text: Paste any INCI list to decode cosmetic functions.
    - link "Compatibility Checker Check active pairings before layering in one routine.":
      - /url: /intelligence?tab=compatibility
      - strong: Compatibility Checker
      - text: Check active pairings before layering in one routine.
    - link "Side-by-Side Compare Compare 2–4 formulations cleanly with zero fake winners.":
      - /url: /intelligence?tab=compare
      - strong: Side-by-Side Compare
      - text: Compare 2–4 formulations cleanly with zero fake winners.
    - link "Saved Formulations Review your bookmarked products, analyses, and comparisons.":
      - /url: /intelligence?tab=saved
      - strong: Saved Formulations
      - text: Review your bookmarked products, analyses, and comparisons.
    - link "My Product Shelf Track products you own, opening dates & expiry.":
      - /url: /shelf
      - strong: My Product Shelf
      - text: Track products you own, opening dates & expiry.
  - region "Quick Ingredient Spotlights":
    - heading "Quick Ingredient Spotlights" [level=2]
    - paragraph: Explore popular actives and filter the unified catalogue by any ingredient inside the Ingredient Analyzer.
    - link "Open Full Analyzer →":
      - /url: /ingredients
    - button "Niacinamide" [pressed]
    - button "Salicylic Acid"
    - button "Hyaluronic Acid"
    - button "Ceramides"
    - button "Vitamin C"
    - heading "Niacinamide — Barrier & Tone Multitasker" [level=3]
    - paragraph: A water-soluble form of Vitamin B3 that supports ceramide synthesis, helps balance visible sebum, and improves the look of uneven tone and enlarged pores.
    - text: "Targets: Acne & Breakouts Oiliness Pores Dark Spots Redness Barrier Support"
    - paragraph:
      - strong: "Usage:"
      - text: Can be used AM and/or PM after cleansing. Well-tolerated at 2%–5% for daily use; higher concentrations (10%) may tingle on sensitive skin.
    - paragraph:
      - strong: "Safety & Layering:"
      - text: Generally well-tolerated across skin types. Introduce one product at a time and patch test if reactive.
    - button "Filter Formulations with Niacinamide"
  - paragraph: Product guidance is strictly educational and non-commercial. RadiantSkincare never invents prices, brands, or medical claims. Always patch test new formulations.
- contentinfo:
  - link "Radiant Skincare — Home":
    - /url: /
    - text: Radiant Skincare
  - paragraph:
    - strong: Glow with AI.
    - text: Your personal skincare, haircare, and beauty companion — educational guidance, ingredient clarity, flexible routines, and non-diagnostic AI support.
  - heading "Platform" [level=2]
  - list:
    - listitem:
      - link "Home":
        - /url: /
    - listitem:
      - link "Skin Care":
        - /url: /skin/dashboard
    - listitem:
      - link "Hair Care":
        - /url: /haircare/dashboard
    - listitem:
      - link "Products":
        - /url: /products
    - listitem:
      - link "Ingredients":
        - /url: /ingredients
    - listitem:
      - link "Routine Studio":
        - /url: /routines
    - listitem:
      - link "Learning Hub":
        - /url: /learn
  - heading "Account & Info" [level=2]
  - list:
    - listitem:
      - link "Sign In":
        - /url: /login
    - listitem:
      - link "Sign Up":
        - /url: /register
    - listitem:
      - link "Discover Guides":
        - /url: /discover
    - listitem:
      - link "About & Safety":
        - /url: /about
    - listitem:
      - link "Privacy Policy":
        - /url: /privacy
    - listitem:
      - link "Terms of Use":
        - /url: /terms
  - text: © 2026 RadiantSkincare. All rights reserved. Educational skincare & haircare guidance — not medical advice.
- region "Notifications Alt+T"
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
  64 |     await page.goto('/');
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
> 81 |     await expect(page.getByText(/Hair Care \(27\)/i)).toBeVisible();
     |                                                       ^ Error: expect(locator).toBeVisible() failed
  82 |   });
  83 | });
  84 | 
```