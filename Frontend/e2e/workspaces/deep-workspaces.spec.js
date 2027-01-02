/* global process */
import { test, expect } from '@playwright/test';

const API_BASE = process.env.PLAYWRIGHT_API_URL || 'http://127.0.0.1:5000';
const ADMIN_EMAIL = process.env.PLAYWRIGHT_ADMIN_EMAIL || '';
const ADMIN_PASSWORD = process.env.PLAYWRIGHT_ADMIN_PASSWORD || '';

function uniqueEmail(prefix) {
  return `${prefix}.${Date.now()}.${Math.floor(Math.random() * 100000)}@example.com`;
}

async function registerAndSeedSession(page, request, prefix) {
  const email = uniqueEmail(prefix);
  const password = 'DeepWorkspaceE2E!2026';
  const response = await request.post(`${API_BASE}/api/register`, {
    data: { username: 'Deep Workspace Tester', email, password },
  });
  expect(response.status()).toBe(201);
  const { token } = await response.json();

  await page.addInitScript(
    ({ authToken, userName }) => {
      localStorage.setItem('token', authToken);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('username', userName);
      localStorage.removeItem('loggedOut');
    },
    { authToken: token, userName: 'Deep Workspace Tester' }
  );

  return { token, password };
}

async function deleteTestAccount(request, token, password) {
  if (!token) return;
  await request.delete(`${API_BASE}/api/user/account`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { currentPassword: password },
  }).catch(() => {});
}

test.describe('Deep workspace journeys: Discover, plans, Progress, Assistant, Notifications and CMS', () => {
  test('Discover supports spotlights search, saved content, interests and challenge participation', async ({
    page,
    request,
  }) => {
    const session = await registerAndSeedSession(page, request, 'e2e.deep.discover');
    try {
      const spotlightResponse = await request.get(
        `${API_BASE}/api/engagement/ingredient-spotlights?limit=12`
      );
      expect(spotlightResponse.status()).toBe(200);
      const spotlightBody = await spotlightResponse.json();
      expect(spotlightBody.items.length).toBeGreaterThan(0);
      const spotlight = spotlightBody.items[0];

      const challengeResponse = await request.get(`${API_BASE}/api/engagement/challenges`, {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      expect(challengeResponse.status()).toBe(200);
      const challengeBody = await challengeResponse.json();
      expect(challengeBody.items.length).toBeGreaterThan(0);
      const challenge = challengeBody.items[0];

      await page.goto('/discover');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Daily Tips, Personalized Feed/i);

      await page.getByRole('tab', { name: /Ingredient Spotlights/i }).click();
      await page.getByLabel('Search spotlight ingredient').fill(spotlight.name);
      const spotlightCard = page.locator('article.rh-card').filter({ hasText: spotlight.name }).first();
      await expect(spotlightCard).toBeVisible();
      await Promise.all([
        page.waitForResponse(
          (res) =>
            res.url().includes('/api/engagement/saved') &&
            res.request().method() === 'POST' &&
            res.status() < 400
        ),
        spotlightCard.getByRole('button', { name: /Save Spotlight/i }).click(),
      ]);

      await page.getByRole('tab', { name: /Saved & Interests/i }).click();
      await expect(page.getByRole('heading', { name: /My Interests & Seasonal Preference/i })).toBeVisible();
      const savedRow = page.locator('.rh-step-row').filter({ hasText: spotlight.name }).first();
      await expect(savedRow).toBeVisible();
      await savedRow.getByRole('button', { name: /^Remove$/i }).click();
      await expect(page.getByRole('heading', { name: /Saved Educational Content \(0\)/i })).toBeVisible();

      const interest = page.getByRole('button', { name: 'skincare', exact: true });
      await interest.click();
      const [savePrefsResponse] = await Promise.all([
        page.waitForResponse(
          (res) =>
            res.url().includes('/api/engagement/preferences') &&
            res.request().method() === 'PUT' &&
            res.status() === 200
        ),
        page.getByRole('button', { name: /Save Interests/i }).click(),
      ]);
      expect(savePrefsResponse.ok()).toBe(true);
      const preferencesResponse = await request.get(`${API_BASE}/api/engagement/preferences`, {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      expect(preferencesResponse.status()).toBe(200);
      const preferences = await preferencesResponse.json();
      expect(preferences.preferences.interests).toContain('skincare');

      await page.getByRole('tab', { name: /^Challenges$/i }).click();
      const challengeCard = page.locator('article.rh-card').filter({ hasText: challenge.title }).first();
      await expect(challengeCard).toBeVisible();
      const joinButton = challengeCard.getByRole('button', { name: /Join Challenge/i });
      if (await joinButton.isVisible()) {
        await joinButton.click();
      }
      await expect(challengeCard.getByRole('button', { name: /Log Today/i })).toBeVisible();
      await challengeCard.getByRole('button', { name: /Log Today/i }).click();
      await expect(challengeCard).toContainText(/Logged check-ins: 1/i);
    } finally {
      await deleteTestAccount(request, session.token, session.password);
    }
  });

  test('Skincare and Haircare Plans generate, save and persist starter plans without profile data', async ({
    page,
    request,
  }) => {
    const session = await registerAndSeedSession(page, request, 'e2e.deep.plans');
    const authHeaders = { Authorization: `Bearer ${session.token}` };
    try {
      await page.goto('/skincare-plan');
      await expect(page.getByRole('heading', { level: 1, name: /Your Skincare Plan/i })).toBeVisible();
      await expect(page.getByText(/non-personalized starter outline/i)).toBeVisible();
      await page.getByRole('button', { name: /Regenerate Suggestions/i }).click();
      const skinSave = page.getByRole('button', { name: /^Save Plan$/i });
      await expect(skinSave).toBeEnabled({ timeout: 20000 });
      await skinSave.click();
      await expect(page.getByText(/personalized skincare plan is saved/i)).toBeVisible();

      const savedSkinResponse = await request.get(`${API_BASE}/api/skincare-plan`, { headers: authHeaders });
      expect(savedSkinResponse.status()).toBe(200);
      expect((await savedSkinResponse.json()).hasSavedPlan).toBe(true);

      await page.goto('/haircare-plan');
      await expect(page.getByRole('heading', { level: 1, name: /Your Personalized Haircare Plan/i })).toBeVisible();
      await expect(page.getByText(/non-personalized wash & conditioning basics/i)).toBeVisible();
      await page.getByRole('button', { name: /^Regenerate Plan$/i }).first().click();
      const hairSave = page.getByRole('button', { name: /^Save Plan$/i });
      await expect(hairSave).toBeEnabled({ timeout: 20000 });
      await hairSave.click();
      await expect(page.getByText(/Haircare plan saved\./i)).toBeVisible();

      const savedHairResponse = await request.get(`${API_BASE}/api/haircare-plan`, { headers: authHeaders });
      expect(savedHairResponse.status()).toBe(200);
      expect((await savedHairResponse.json()).hasSavedPlan).toBe(true);
    } finally {
      await deleteTestAccount(request, session.token, session.password);
    }
  });

  test('Progress Insights date range, private journal entries and goal lifecycle persist', async ({
    page,
    request,
  }) => {
    const session = await registerAndSeedSession(page, request, 'e2e.deep.progress');
    try {
      await page.goto('/progress');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/My Beauty Journal, Check-ins & Progress Insights/i);
      const dateRange = page.getByLabel('Date range');
      await dateRange.selectOption('90');
      await expect(dateRange).toHaveValue('90');

      await page.getByRole('tab', { name: /Beauty Journal/i }).click();
      const entryTitle = `Deep audit journal ${Date.now()}`;
      await page.getByLabel('Title', { exact: true }).fill(entryTitle);
      await page.getByLabel('Notes (optional)').fill('Observed that a simpler routine felt comfortable.');
      await page.getByRole('button', { name: /Save Entry/i }).click();
      await expect(page.getByText(entryTitle, { exact: true })).toBeVisible();

      await page.getByRole('tab', { name: /My Goals/i }).click();
      const goalTitle = `Deep audit goal ${Date.now()}`;
      await page.getByLabel('Goal Title').fill(goalTitle);
      await page.getByRole('button', { name: /Add Goal/i }).click();
      const goalCard = page.locator('article.rh-card').filter({ hasText: goalTitle }).first();
      await expect(goalCard).toBeVisible();
      await goalCard.getByRole('button', { name: /^Complete$/i }).click();
      await expect(goalCard).toContainText('completed');
      await goalCard.getByRole('button', { name: /^Delete$/i }).click();
      await expect(page.getByText(goalTitle, { exact: true })).toHaveCount(0);
    } finally {
      await deleteTestAccount(request, session.token, session.password);
    }
  });

  test('AI Assistant responds immediately, keeps mobile chat usable, clears and deletes a conversation; Notifications sync and update', async ({
    page,
    request,
  }) => {
    const session = await registerAndSeedSession(page, request, 'e2e.deep.assistant');
    const authHeaders = { Authorization: `Bearer ${session.token}` };
    try {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/assistant');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/Your Personal Beauty & Care Companion/i);
      await expect(page.locator('.assistant-history-panel')).toBeVisible();
      await expect(page.locator('.assistant-conversation-list')).toBeVisible();

      const question = 'What does glycerin do in skincare?';
      await page.route('**/assistant/conversations/*/messages', async (route) => {
        await page.waitForTimeout(1200);
        await route.continue();
      });
      await page.getByLabel('Ask the AI Beauty Assistant').fill(question);
      await page.getByRole('button', { name: /^Send$/i }).click();

      // The question and an assistant pending state render before the delayed message API responds.
      const userMessage = page.locator('.assistant-message--user').filter({ hasText: question });
      await expect(userMessage).toBeVisible({ timeout: 1000 });
      await expect(page.getByRole('status', { name: /Generating response/i })).toBeVisible();
      const assistantReply = page.locator('article.rh-card').filter({ hasText: 'AI Beauty Assistant' }).last();
      await expect(assistantReply).toContainText(/Glycerin/i, { timeout: 20000 });
      await expect(assistantReply).toContainText(/cosmetic education only/i);

      const desktopChatLayout = await page.evaluate(() => {
        const panel = document.querySelector('.assistant-chat-panel');
        const transcript = document.querySelector('.assistant-message-list');
        const composer = document.querySelector('.assistant-composer');
        return {
          viewportWidth: window.innerWidth,
          documentWidth: document.documentElement.scrollWidth,
          panelHeight: panel.getBoundingClientRect().height,
          transcriptOverflowY: getComputedStyle(transcript).overflowY,
          composerVisible: composer.getBoundingClientRect().height > 0,
        };
      });
      expect(desktopChatLayout.documentWidth).toBeLessThanOrEqual(desktopChatLayout.viewportWidth);
      expect(desktopChatLayout.panelHeight).toBeGreaterThan(400);
      expect(desktopChatLayout.transcriptOverflowY).toBe('auto');
      expect(desktopChatLayout.composerVisible).toBe(true);
      const desktopTranscript = page.locator('.assistant-message-list');
      await expect.poll(() => desktopTranscript.evaluate((node) => (
        node.scrollHeight - node.scrollTop - node.clientHeight
      ))).toBeLessThanOrEqual(112);

      // Force transcript overflow in-browser to verify the desktop "Latest message" control.
      const transcript = page.locator('.assistant-message-list');
      await transcript.evaluate((node) => {
        node.style.flex = '0 0 180px';
        node.style.height = '180px';
        const sample = node.lastElementChild;
        for (let index = 0; index < 10; index += 1) {
          const clone = sample.cloneNode(true);
          clone.setAttribute('data-e2e-scroll-clone', 'true');
          node.appendChild(clone);
        }
        node.dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: -120 }));
        node.scrollTop = 0;
        node.dispatchEvent(new Event('scroll', { bubbles: true }));
      });
      await expect(page.getByRole('button', { name: /Latest message/i })).toBeVisible();
      await page.getByRole('button', { name: /Latest message/i }).click();
      await expect.poll(() => transcript.evaluate((node) => (
        node.scrollHeight - node.scrollTop - node.clientHeight
      ))).toBeLessThan(24);

      // Sending another message from an older scroll position must re-enable
      // follow-to-latest on desktop and keep the pending row in view.
      await transcript.evaluate((node) => {
        node.scrollTop = 0;
        node.dispatchEvent(new Event('scroll', { bubbles: true }));
      });
      await expect(page.getByRole('button', { name: /Latest message/i })).toBeVisible();
      const followUpQuestion = 'How should I layer a moisturizer after glycerin?';
      await page.getByLabel('Ask the AI Beauty Assistant').fill(followUpQuestion);
      await page.getByRole('button', { name: /^Send$/i }).click();
      await expect(
        page.locator('.assistant-message--user').filter({ hasText: followUpQuestion }),
      ).toBeVisible();
      await expect(page.locator('.assistant-typing-indicator')).toBeVisible();
      await expect.poll(() => transcript.evaluate((node) => (
        node.scrollHeight - node.scrollTop - node.clientHeight
      ))).toBeLessThanOrEqual(112);

      await transcript.evaluate((node) => {
        node.querySelectorAll('[data-e2e-scroll-clone]').forEach((clone) => clone.remove());
        node.style.flex = '';
        node.style.height = '';
        node.dispatchEvent(new Event('scroll', { bubbles: true }));
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.locator('.assistant-message--assistant').last().scrollIntoViewIfNeeded();
      await expect(page.locator('.assistant-conversation-list')).toBeHidden();

      const mobileChatLayout = await page.evaluate(() => ({
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        transcriptOverflowY: getComputedStyle(document.querySelector('.assistant-message-list')).overflowY,
        chatPanelHeight: document.querySelector('.assistant-chat-panel')?.getBoundingClientRect().height || 0,
        inputVisible: Boolean(document.querySelector('#assistant-input')?.getBoundingClientRect().height),
        sendVisible: Boolean(document.querySelector('.assistant-send-button')?.getBoundingClientRect().height),
        latestMessageVisible: (() => {
          const node = document.querySelector('.assistant-message-list')?.lastElementChild;
          return Boolean(node && node.getBoundingClientRect().bottom <= window.innerHeight);
        })(),
      }));
      expect(mobileChatLayout.documentWidth).toBeLessThanOrEqual(mobileChatLayout.viewportWidth);
      expect(mobileChatLayout.transcriptOverflowY).toBe('auto');
      expect(mobileChatLayout.chatPanelHeight).toBeGreaterThan(360);
      expect(mobileChatLayout.inputVisible).toBe(true);
      expect(mobileChatLayout.sendVisible).toBe(true);
      await expect.poll(() => page.evaluate(() => {
        const node = document.querySelector('.assistant-message-list')?.lastElementChild;
        const composer = document.querySelector('.assistant-composer');
        return Boolean(node && composer
          && node.getBoundingClientRect().bottom <= composer.getBoundingClientRect().top);
      })).toBe(true);

      // Mobile keeps the document stationary and scrolls only the transcript.
      // Sending from an older transcript position must restore follow-to-latest.
      await transcript.evaluate((node) => {
        node.scrollTop = 0;
        node.dispatchEvent(new Event('scroll', { bubbles: true }));
      });
      const mobileFollowUp = 'Can I use a moisturizer after applying glycerin?';
      await page.getByLabel('Ask the AI Beauty Assistant').fill(mobileFollowUp);
      await page.getByRole('button', { name: /^Send$/i }).click();
      await expect(
        page.locator('.assistant-message--user').filter({ hasText: mobileFollowUp }),
      ).toBeVisible();
      await expect(page.locator('.assistant-typing-indicator')).toBeVisible();
      await expect.poll(() => page.evaluate(() => {
        const node = document.querySelector('.assistant-message-list')?.lastElementChild;
        const composer = document.querySelector('.assistant-composer');
        return Boolean(node && composer
          && node.getBoundingClientRect().bottom <= composer.getBoundingClientRect().top);
      })).toBe(true);
      await expect(page.locator('.assistant-typing-indicator')).toHaveCount(0, { timeout: 20000 });
      await expect.poll(() => page.evaluate(() => {
        const node = document.querySelector('.assistant-message-list')?.lastElementChild;
        const composer = document.querySelector('.assistant-composer');
        return Boolean(node && composer
          && node.getBoundingClientRect().bottom <= composer.getBoundingClientRect().top);
      })).toBe(true);

      await page.getByRole('button', { name: /^History$/i }).click();
      await expect(page.locator('.assistant-conversation-list')).toBeVisible();
      await expect(page.locator('.assistant-conversation-list')).toContainText(/glycerin/i);
      await page.getByRole('button', { name: /Hide history/i }).click();
      await expect(page.locator('.assistant-conversation-list')).toBeHidden();

      await page.getByRole('button', { name: /^Clear$/i }).click();
      await expect(page.getByRole('heading', { name: /Ask anything about beauty and personal care/i })).toBeVisible();
      await page.getByRole('button', { name: /^History$/i }).click();
      await expect(page.locator('.assistant-conversation-list')).toBeVisible();
      const conversationsResponse = await request.get(`${API_BASE}/api/assistant/conversations`, { headers: authHeaders });
      expect(conversationsResponse.status()).toBe(200);
      const conversations = await conversationsResponse.json();
      expect(conversations.items.length).toBeGreaterThan(0);
      const conversationId = conversations.items[0].id;
      await Promise.all([
        page.waitForResponse(
          (res) =>
            res.url().includes(`/api/assistant/conversations/${conversationId}`) &&
            res.request().method() === 'DELETE' &&
            res.status() === 200
        ),
        page.getByRole('button', { name: `Delete ${conversations.items[0].title}` }).click(),
      ]);
      const afterDelete = await request.get(`${API_BASE}/api/assistant/conversations`, { headers: authHeaders });
      expect((await afterDelete.json()).items.some((item) => item.id === conversationId)).toBe(false);

      const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(new Date());
      const ruleId = `e2e-deep-${Date.now()}`;
      const notificationTitle = 'Deep workspace E2E reminder';
      const prefResponse = await request.put(`${API_BASE}/api/routine-hub/reminders/preferences`, {
        headers: authHeaders,
        data: {
          timezone: 'UTC',
          globalPaused: false,
          rules: [{
            ruleId,
            label: notificationTitle,
            category: 'custom',
            days: [weekday],
            timeHHMM: '00:00',
            message: 'Confirm the reminder appears and can be updated.',
            enabled: true,
          }],
        },
      });
      expect(prefResponse.status()).toBe(200);

      const syncResponse = await request.post(`${API_BASE}/api/routine-hub/notifications/sync`, {
        headers: authHeaders,
        data: {},
      });
      expect(syncResponse.status()).toBe(200);

      await page.goto('/notifications');
      const notificationCard = page.locator('article.rh-card').filter({ hasText: notificationTitle }).first();
      await expect(notificationCard).toBeVisible();
      await notificationCard.getByRole('button', { name: /Mark Read/i }).click();
      await expect(notificationCard).toContainText('read', { timeout: 10000 });
      await notificationCard.getByRole('button', { name: /^Dismiss$/i }).click();
      await expect(notificationCard).toContainText('dismissed', { timeout: 10000 });
    } finally {
      await deleteTestAccount(request, session.token, session.password);
    }
  });

  test('Admin CMS creates, edits, versions and archives product and ingredient records', async ({ page, request }) => {
    test.skip(!ADMIN_EMAIL || !ADMIN_PASSWORD, 'Admin credentials are supplied by the CI E2E workflow.');

    await page.goto('/login');
    await page.locator('input[name="email"]').fill(ADMIN_EMAIL);
    await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
    await page.getByRole('button', { name: /^Login$/i }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15000 });

    const stamp = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const productId = `E2E-PROD-${stamp}`.slice(0, 38);
    const productName = `E2E Formulation ${stamp}`;
    const editedProductName = `E2E Formulation Edited ${stamp}`;

    await page.getByRole('tab', { name: /^Products$/i }).click();
    await expect(page.getByRole('heading', { name: /Add Formulation Reference/i })).toBeVisible();
    await page.getByPlaceholder(/Product ID \(e\.g\. REF-SKIN-01\)/i).fill(productId);
    await page.getByPlaceholder(/^Formulation Name$/i).fill(productName);
    await page.getByPlaceholder(/Category \(e\.g\. Cleanser, Shampoo\)/i).fill('Cleanser');
    await page.getByRole('button', { name: /Add Formulation Reference/i }).click();

    let productRow = page.locator('.rh-step-row').filter({ hasText: productId }).first();
    await expect(productRow).toContainText(productName);
    await productRow.getByRole('button', { name: /^Edit$/i }).click();
    await page.getByPlaceholder(/^Product Name$/i).fill(editedProductName);
    await page.getByRole('button', { name: /Save Product Update/i }).click();
    productRow = page.locator('.rh-step-row').filter({ hasText: productId }).first();
    await expect(productRow).toContainText(editedProductName);
    await productRow.getByRole('button', { name: /^Archive$/i }).click();
    await expect(productRow).toContainText('Archived');

    const ingredientId = `e2e-ingredient-${stamp}`.toLowerCase();
    const ingredientName = `E2E Ingredient ${stamp}`;
    const sourceJson = JSON.stringify([{
      title: 'E2E ingredient reference',
      publisher: 'RadiantSkincare test suite',
      url: 'https://example.com/e2e-ingredient-reference',
      note: 'Temporary reference used only by the automated CMS test.',
    }]);

    await page.getByRole('tab', { name: /^Ingredients$/i }).click();
    await expect(page.getByRole('heading', { name: /Add Ingredient Knowledge Record/i })).toBeVisible();
    await page.getByPlaceholder(/slug-id \(e\.g\. ectoin-complex\)/i).fill(ingredientId);
    await page.getByPlaceholder(/^Ingredient Name$/i).fill(ingredientName);
    await page.getByPlaceholder(/^INCI Name$/i).fill(ingredientName);
    await page.getByPlaceholder(/Category \(e\.g\. Hydrating ingredients\)/i).fill('Hydrating ingredients');
    await page.getByPlaceholder(/Simple explanation \(required\)/i).fill('Temporary educational ingredient record used to validate CMS workflows.');
    await page.locator('#cms-ingredient-sources-create').fill(sourceJson);
    await page.getByRole('button', { name: /Add Ingredient Record/i }).click();

    let ingredientRow = page.locator('.rh-step-row').filter({ hasText: ingredientId }).first();
    await expect(ingredientRow).toContainText(ingredientName);
    await ingredientRow.getByRole('button', { name: /^Edit$/i }).click();
    const actualSourceValue = await page.locator('#cms-ingredient-sources-edit').inputValue();
    expect(JSON.parse(actualSourceValue)).toEqual(JSON.parse(sourceJson));
    const updatedSourceJson = JSON.stringify([{
      title: 'Updated E2E ingredient reference',
      publisher: 'RadiantSkincare test suite',
      url: 'https://example.com/e2e-ingredient-reference-updated',
    }]);
    await page.locator('#cms-ingredient-sources-edit').fill(updatedSourceJson);
    await page.getByRole('button', { name: /^Save Ingredient$/i }).click();
    ingredientRow = page.locator('.rh-step-row').filter({ hasText: ingredientId }).first();
    await expect(ingredientRow).toContainText(ingredientName);
    await ingredientRow.getByRole('button', { name: /^Archive$/i }).click();
    await expect(ingredientRow).toContainText('Archived');

    const token = await page.evaluate(() => localStorage.getItem('token') || '');
    const versionsResponse = await request.get(
      `${API_BASE}/api/admin/cms/versions/ingredient/${ingredientId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(versionsResponse.status()).toBe(200);
    const versionBody = await versionsResponse.json();
    expect((versionBody.versions || versionBody.items || []).length).toBeGreaterThan(0);
  });
});
