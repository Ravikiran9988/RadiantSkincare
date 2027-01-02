import { test, expect } from '@playwright/test';

test.describe('Compact workspace card sizing', () => {
  test('keeps Discover headers, panels and content cards compact', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/discover');

    const metrics = await page.evaluate(() => {
      const root = document.createElement('div');
      root.className = 'dashboard-page rh-page rh-page--compact-cards rh-page--discover';
      const hero = document.createElement('header');
      hero.className = 'workspace-hero-card';
      const panel = document.createElement('section');
      panel.className = 'rh-panel';
      const card = document.createElement('article');
      card.className = 'rh-card';
      panel.append(card);
      root.append(hero, panel);
      document.body.append(root);
      const result = {
        hero: parseFloat(getComputedStyle(hero).paddingTop),
        panel: parseFloat(getComputedStyle(panel).paddingTop),
        card: parseFloat(getComputedStyle(card).paddingTop),
      };
      root.remove();
      return result;
    });

    expect(metrics.hero).toBeLessThanOrEqual(18);
    expect(metrics.panel).toBeLessThanOrEqual(20);
    expect(metrics.card).toBeLessThanOrEqual(14);
  });

  test('keeps Ingredient Spotlight preview cards denser than full-width panels', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/ingredients');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Ingredient Encyclopedia/i);

    const metrics = await page.evaluate(() => {
      const root = document.createElement('div');
      root.className = 'dashboard-page ingredients-dashboard-page';
      const hero = document.createElement('header');
      hero.className = 'workspace-hero-card workspace-hero-card--catalog-compact';
      const grid = document.createElement('div');
      grid.className = 'ingredients-spotlight-grid';
      const card = document.createElement('a');
      card.className = 'pi-card pi-card--spotlight';
      grid.append(card);
      root.append(hero, grid);
      document.body.append(root);
      const result = {
        hero: parseFloat(getComputedStyle(hero).paddingTop),
        card: parseFloat(getComputedStyle(card).paddingTop),
        gap: parseFloat(getComputedStyle(grid).gap),
      };
      root.remove();
      return result;
    });

    expect(metrics.hero).toBeLessThanOrEqual(17);
    expect(metrics.card).toBeLessThanOrEqual(14);
    expect(metrics.gap).toBeLessThanOrEqual(12);
  });

  test('preserves compact sizing across learning, plan, dashboard, assistant and detection workspaces', async ({ page }) => {
    await page.goto('/discover');

    const metrics = await page.evaluate(() => {
      const fixture = (rootClass, selectors) => {
        const root = document.createElement('div');
        root.className = rootClass;
        const nodes = {};
        for (const [key, className] of Object.entries(selectors)) {
          const node = document.createElement('div');
          node.className = className;
          root.append(node);
          nodes[key] = node;
        }
        document.body.append(root);
        const values = Object.fromEntries(
          Object.entries(nodes).map(([key, node]) => [key, parseFloat(getComputedStyle(node).paddingTop)])
        );
        root.remove();
        return values;
      };

      return {
        dashboard: fixture('dashboard-page dashboard-page--compact-workspaces', {
          workspace: 'card dashboard-workspace-card',
        }),
        learning: fixture('rh-page learning-page--compact', {
          academy: 'lh-academy-card',
          course: 'lh-course-card',
          path: 'lh-path-card',
        }),
        plan: fixture('dashboard-page plan-page plan-page--compact', {
          step: 'plan-step-card',
        }),
        assistant: fixture('dashboard-page rh-page rh-page--compact-cards assistant-page', {
          panel: 'rh-panel',
          message: 'rh-card',
        }),
        detection: fixture('dashboard-page consultation-page consultation-page--compact', {
          upload: 'card consultant-card',
        }),
      };
    });

    expect(metrics.dashboard.workspace).toBeLessThanOrEqual(17);
    expect(metrics.learning.academy).toBeLessThanOrEqual(16);
    expect(metrics.learning.course).toBeLessThanOrEqual(16);
    expect(metrics.learning.path).toBeLessThanOrEqual(16);
    expect(metrics.plan.step).toBeLessThanOrEqual(17);
    expect(metrics.assistant.panel).toBeLessThanOrEqual(20);
    expect(metrics.assistant.message).toBeLessThanOrEqual(14);
    expect(metrics.detection.upload).toBeLessThanOrEqual(18);
  });
});
