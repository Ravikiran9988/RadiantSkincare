import { test, expect } from '@playwright/test';

test.describe('Discover workspace navigation', () => {
  test('opens Ingredient Spotlights from a URL and restores the selected tab', async ({ page }) => {
    await page.goto('/discover?tab=ingredients');
    const spotlightsTab = page.getByRole('tab', { name: /Ingredient Spotlights/i });
    await expect(spotlightsTab).toHaveAttribute('aria-selected', 'true');
    await expect(page).toHaveURL(/tab=ingredients/);

    await page.reload();
    await expect(page.getByRole('tab', { name: /Ingredient Spotlights/i })).toHaveAttribute('aria-selected', 'true');

    await page.getByRole('tab', { name: /For You/i }).click();
    await expect(page.getByRole('tab', { name: /For You/i })).toHaveAttribute('aria-selected', 'true');
    await expect(page).not.toHaveURL(/tab=/);
  });

  test('keeps Discover tabs in a horizontal mobile navigation strip', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/discover');
    const tabs = page.getByRole('tablist', { name: /Discover sections/i });
    await expect(tabs).toBeVisible();
    const overflow = await tabs.evaluate((element) => getComputedStyle(element).overflowX);
    expect(['auto', 'scroll']).toContain(overflow);
  });
});
