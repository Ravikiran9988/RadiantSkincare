/* global process */
import { test, expect } from '@playwright/test';

const RAW_API_URL = (process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:5000/api').replace(/\/+$/, '');
const API_BASE = RAW_API_URL.endsWith('/api') ? RAW_API_URL : `${RAW_API_URL}/api`;

test.describe('Ingredients Encyclopedia & Intelligence Dashboard', () => {
  test('displays live ingredient stats, category chips, domain filter, search, advanced filters, URL sync & sorting', async ({ page, request }) => {
    const metadataResponse = await request.get(`${API_BASE}/product-intelligence/ingredients/metadata`);
    expect(metadataResponse.ok()).toBeTruthy();
    const { stats, productLinkStats } = await metadataResponse.json();

    await page.goto('/ingredients');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Ingredient Encyclopedia/i);

    // Compare the dashboard's accessible stat controls with the live API values.
    await expect(page.getByRole('button', { name: new RegExp(`^All Ingredients\\s+${stats.totalIngredients}\\b`, 'i') })).toBeVisible();
    await expect(page.getByRole('button', { name: new RegExp(`^Skincare-Relevant\\s+${stats.skincareCount}\\b`, 'i') })).toBeVisible();
    await expect(page.getByRole('button', { name: new RegExp(`^Haircare & Scalp\\s+${stats.haircareCount}\\b`, 'i') })).toBeVisible();
    await expect(page.getByRole('button', { name: new RegExp(`^Shared Skin & Hair\\s+${stats.bothCount}\\b`, 'i') })).toBeVisible();
    await expect(
      page.getByText(new RegExp(`${productLinkStats.totalMatchedKeyLinks} matched ingredient links across ${productLinkStats.productsCovered} products`, 'i'))
    ).toBeVisible();

    // Shared-domain metric must select the dual-domain records, not the catalogue-link count.
    await page.getByRole('button', { name: new RegExp(`^Shared Skin & Hair\\s+${stats.bothCount}\\b`, 'i') }).click();
    await expect(page).toHaveURL(/domain=both/);

    // Filter to Haircare & Scalp and search for amodimethicone
    await page.getByLabel(/^Domain$/i).selectOption('haircare');
    await expect(page).toHaveURL(/domain=haircare/);
    await page.getByLabel(/Search name, INCI, alias, or function/i).fill('Amodimethicone');
    await expect(page).toHaveURL(/q=Amodimethicone/);
    await expect(page.getByRole('link', { name: /^Amodimethicone$/i }).first()).toBeVisible();

    // Open Advanced Filters & verify evidence filter sync
    await page.getByRole('button', { name: /More Filters/i }).click();
    await page.getByLabel(/Evidence label/i).selectOption('established_cosmetic');
    await expect(page).toHaveURL(/evidenceLevel=established_cosmetic/);

    // Clear all filters & sort
    await page.getByRole('button', { name: /Clear all filters/i }).click();
    await page.getByLabel(/Sort by/i).selectOption('name');
    await expect(page).toHaveURL(/sort=name/);
  });

  test('renders comprehensive Ingredient Detail page, linked products, INCI Analyzer, Compatibility & Compare tools', async ({ page }) => {
    // 1. Detail page with related products & relationship badges
    await page.goto('/ingredients/niacinamide');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Niacinamide/i);
    await expect(page.getByRole('heading', { name: /Overview & Nomenclature/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Main Cosmetic Functions/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Evidence Classification & References/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Products Listing This Ingredient/i })).toBeVisible();
    await expect(page.getByText(/Catalogue-declared key ingredient/i).first()).toBeVisible();

    // 2. INCI Analyzer tab
    await page.goto('/ingredients?tab=analyzer');
    await page.getByRole('button', { name: /Try Example List/i }).click();
    await page.getByRole('button', { name: /Analyze Ingredients/i }).click();
    await expect(page.getByText(/Grouped by Cosmetic Function/i)).toBeVisible();
    await expect(page.getByText('Mystery Peptide 99', { exact: true })).toBeVisible();

    // 3. Compare (2–4) tab
    await page.goto('/ingredients?tab=compare');
    await page.getByRole('button', { name: /Dimethicone vs Amodimethicone/i }).click();
    await expect(page.getByText(/Substitutability Context/i)).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /^Dimethicone\b/i })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /^Amodimethicone\b/i })).toBeVisible();
  });

  test('supports authenticated Save Ingredient, Recently Viewed shortcut, and clean deletion', async ({ page, request }) => {
    test.setTimeout(60000);
    const stamp = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const email = `pw-ingredients-${stamp}@example.com`;
    const password = 'PwIngredientsTestPassword!2026';

    const reg = await request.post(`${API_BASE}/register`, {
      data: { username: 'PW Ingredients User', email, password },
    });
    expect(reg.ok()).toBeTruthy();

    try {
      await page.goto('/login');
      await page.getByLabel(/Email/i).fill(email);
      await page.getByLabel(/^Password$/i).fill(password);
      await page.getByRole('button', { name: /^(Login|Sign In)$/i }).click();
      await expect(page).toHaveURL(/\/(dashboard|onboarding)/);

      await page.goto('/ingredients/ceramide-np');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Ceramide NP/i);
      await page.getByRole('button', { name: /Save Ingredient/i }).click();
      await expect(page.getByRole('button', { name: /^Saved$/i })).toBeVisible();

      await page.goto('/ingredients');
      await expect(page.getByRole('heading', { name: /Your Ingredient Shortcuts/i })).toBeVisible();
      await expect(page.getByText(/Ceramide NP/i).first()).toBeVisible();
    } finally {
      const login = await request.post(`${API_BASE}/login`, { data: { email, password } });
      if (login.ok()) {
        const { token } = await login.json();
        await request.delete(`${API_BASE}/user/account`, {
          headers: { Authorization: `Bearer ${token}` },
          data: { password, confirmText: 'DELETE' },
        });
      }
    }
  });
});
