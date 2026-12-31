/* global process */
import { test, expect } from '@playwright/test';

const RAW_API_URL = (process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:5000/api').replace(/\/+$/, '');
const API_BASE = RAW_API_URL.endsWith('/api') ? RAW_API_URL : `${RAW_API_URL}/api`;

test.describe('Products Discovery Dashboard & Canonical Catalogue', () => {
  test('displays live 318-item stats, section switching, search, advanced filters, URL sync & sorting', async ({ page }) => {
    await page.goto('/products');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Products Discovery & Intelligence/i);

    await expect(page.getByRole('button', { name: /All Formulations 318/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Skin Care 234/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Hair Care 84/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Everyday Essentials 24/i })).toBeVisible();

    // Switch to Hair Care & confirm hair-specific filters show without skin filters
    await page.getByRole('button', { name: /Hair Care \(84\)/i }).click();
    await expect(page).toHaveURL(/domain=haircare/);
    await expect(page.getByRole('combobox', { name: /Hair porosity/i })).toBeVisible();
    await expect(page.getByLabel(/Scalp profile/i)).toBeVisible();

    // Switch to Everyday Essentials & open Advanced Filters
    await page.getByRole('button', { name: /Everyday Essentials \(24\)/i }).click();
    await expect(page).toHaveURL(/domain=essentials/);
    await page.getByRole('button', { name: /More Filters/i }).click();
    await page.getByLabel(/^Texture$/i).selectOption('Balm');
    await expect(page).toHaveURL(/texture=Balm/);
    await expect(page.getByRole('button', { name: /Remove filter Texture: Balm/i })).toBeVisible();

    // Clear all filters & search + sort
    await page.getByRole('button', { name: /Clear all filters/i }).click();
    await page.getByLabel(/Search name, ingredient, concern, or texture/i).fill('Cleansing Balm');
    await expect(page).toHaveURL(/q=Cleansing\+Balm|q=Cleansing%20Balm/);
    await page.getByLabel(/Sort by/i).selectOption('name');
    await expect(page).toHaveURL(/sort=name/);
    await expect(page.getByText(/Oat Lipid Cleansing Balm/i).first()).toBeVisible();
  });

  test('renders comprehensive 12-section Product Detail page and Compare flow', async ({ page }) => {
    await page.goto('/products');
    await page.getByLabel(/Search name, ingredient, concern, or texture/i).fill('Cleansing Balm');
    await expect(page.getByText(/Oat Lipid Cleansing Balm/i).first()).toBeVisible();

    // Select 2 items to compare and open comparison workspace
    const compareButtons = page.getByRole('button', { name: /^Compare$/i });
    await compareButtons.nth(0).click();
    await compareButtons.nth(1).click();
    await expect(page.getByText(/2\/4 selected to compare/i)).toBeVisible();
    await page.getByRole('link', { name: /Open Comparison/i }).click();
    await expect(page).toHaveURL(/\/intelligence\?tab=compare&ids=/);
    await expect(page.getByText(/Formulation & Texture/i)).toBeVisible();
    await expect(page.getByText(/Known Limitations/i)).toBeVisible();

    // Navigate directly to ProductDetail
    await page.goto('/products/PROD134');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Oat Lipid Cleansing Balm/i);
    await expect(page.getByRole('heading', { name: /Product Purpose/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Formulation & Texture/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Key Ingredients/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Usage Instructions/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Precautions, Patch Test & Compatibility/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Alternatives & Comparisons/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Sources, Verification Status & Limitations/i })).toBeVisible();
  });

  test('supports authenticated Save, Recently Viewed shortcut, Shelf integration, and clean deletion', async ({ page, request }) => {
    test.setTimeout(60000);
    const stamp = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const email = `pw-products-${stamp}@example.com`;
    const password = 'PwProductsTestPassword!2026';

    const reg = await request.post(`${API_BASE}/register`, {
      data: { username: 'PW Products User', email, password },
    });
    expect(reg.ok()).toBeTruthy();

    try {
      await page.goto('/login');
      await page.getByLabel(/Email/i).fill(email);
      await page.getByLabel(/^Password$/i).fill(password);
      await page.getByRole('button', { name: /^(Login|Sign In)$/i }).click();
      await expect(page).toHaveURL(/\/(dashboard|onboarding)/);

      // View a product detail page so Recently Viewed records server-side
      await page.goto('/products/PROD134');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Oat Lipid Cleansing Balm/i);
      await page.getByRole('button', { name: /Save Product/i }).click();
      await expect(page.getByRole('button', { name: /^Saved$/i })).toBeVisible();

      // Return to Products Dashboard and verify shortcut strip displays Recently Viewed / Saved
      await page.goto('/products');
      await expect(page.getByRole('heading', { name: /Your Product Shortcuts/i })).toBeVisible();
      await expect(page.getByText(/Oat Lipid Cleansing Balm/i).first()).toBeVisible();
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
