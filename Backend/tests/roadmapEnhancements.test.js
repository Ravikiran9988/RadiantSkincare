const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

process.env.JWT_SECRET = 'roadmap_enhancements_test_secret_at_least_32_chars';
process.env.NODE_ENV = 'test';

const User = require('../models/User1');
const PlatformSetting = require('../models/PlatformSetting');
const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const SkincarePlan = require('../models/SkincarePlan');
const HaircarePlan = require('../models/HaircarePlan');
const TrackedRoutine = require('../models/TrackedRoutine');
const ShelfProduct = require('../models/ShelfProduct');
const PersonalGoal = require('../models/PersonalGoal');
const AssistantConversation = require('../models/AssistantConversation');
const { pickAllowedPlatformSettings } = require('../services/admin/cmsSecurityService');
const {
  getAiAvailabilityFlags,
  invalidateAiAvailabilityCache,
  getProviderReadiness,
} = require('../services/admin/aiAvailabilityService');
const { buildRoutineAudit } = require('../services/routineManagement/routineService');
const { generateAssistantReply } = require('../services/assistant/assistantOrchestrator');
const { createApp } = require('../server');

function signToken(user) {
  return jwt.sign(
    { id: String(user._id), role: user.role || 'user', tokenVersion: user.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app', expiresIn: '1h' }
  );
}

function makeQuery(result) {
  return {
    select: () => makeQuery(result),
    sort: async () => result,
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  };
}

function requestJson(baseUrl, path, { method = 'GET', token = null, body = null } = {}) {
  const url = new URL(path, baseUrl);
  const payload = body !== null ? JSON.stringify(body) : null;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (payload !== null) {
    headers['Content-Type'] = 'application/json';
    headers['Content-Length'] = Buffer.byteLength(payload);
  }
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null }); }
        catch { resolve({ status: res.statusCode, data: raw }); }
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(payload);
    req.end();
  });
}

test('pickAllowedPlatformSettings accepts AI kill-switches and rejects secret keys', () => {
  const { update, rejectedKeys } = pickAllowedPlatformSettings({
    featureFlags: {
      enableAiSkinAnalysis: false,
      enableAiAssistant: false,
      enableChallenges: true,
    },
    HF_TOKEN: 'should-be-rejected',
  });
  assert.deepEqual(rejectedKeys, ['HF_TOKEN']);
  assert.equal(update.featureFlags.enableAiSkinAnalysis, false);
  assert.equal(update.featureFlags.enableAiAssistant, false);
  assert.equal(update.featureFlags.enableChallenges, true);
  assert.equal(update.featureFlags.enableProductComparison, true);
});

test('getProviderReadiness returns booleans only and never leaks env secrets', () => {
  const prevGroq = process.env.GROQ_API_KEY;
  const prevResend = process.env.RESEND_API_KEY;
  process.env.GROQ_API_KEY = 'gsk_super_secret_do_not_leak';
  process.env.RESEND_API_KEY = 'your_resend_key_placeholder';
  try {
    const readiness = getProviderReadiness();
    assert.equal(readiness.groqConfigured, true);
    assert.equal(readiness.emailConfigured, false);
    for (const val of Object.values(readiness)) {
      assert.equal(typeof val, 'boolean');
    }
    const serialized = JSON.stringify(readiness);
    assert.equal(serialized.includes('gsk_super_secret'), false);
    assert.equal(serialized.includes('placeholder'), false);
  } finally {
    if (prevGroq === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = prevGroq;
    if (prevResend === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = prevResend;
  }
});

test('AI emergency disable switches block skin analysis & assistant with 503', async () => {
  const userId = randomUUID();
  const convId = randomUUID();
  const user = { _id: userId, role: 'user', tokenVersion: 0, isSuspended: false };
  const token = signToken(user);

  const origUserFindById = User.findById;
  const origSettingFindOne = PlatformSetting.findOne;
  const origConvFindOne = AssistantConversation.findOne;
  const origGroq = process.env.GROQ_API_KEY;
  const origHf = process.env.HF_TOKEN;
  delete process.env.GROQ_API_KEY;
  delete process.env.HF_TOKEN;

  User.findById = () => makeQuery(user);
  PlatformSetting.findOne = async () => ({
    key: 'global',
    featureFlags: { enableAiSkinAnalysis: false, enableAiAssistant: false },
  });
  AssistantConversation.findOne = async () => ({
    _id: convId,
    userId,
    title: 'Test',
    messages: [],
    save: async () => {},
  });
  invalidateAiAvailabilityCache();

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const flags = await getAiAvailabilityFlags({ bypassCache: true });
    assert.equal(flags.enableAiSkinAnalysis, false);
    assert.equal(flags.enableAiAssistant, false);

    const statusRes = await requestJson(baseUrl, '/api/assistant/status');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.data.enabled, false);
    assert.equal(statusRes.data.mode, 'disabled_by_admin');

    const msgRes = await requestJson(baseUrl, `/api/assistant/conversations/${convId}/messages`, {
      method: 'POST',
      token,
      body: { message: 'Tell me about niacinamide' },
    });
    assert.equal(msgRes.status, 503);
    assert.equal(msgRes.data.code, 'AI_DISABLED_BY_ADMIN');

    const skinRes = await requestJson(baseUrl, '/api/ai/analyze-skin', {
      method: 'POST',
      token,
      body: {},
    });
    assert.equal(skinRes.status, 503);
    assert.equal(skinRes.data.code, 'AI_DISABLED_BY_ADMIN');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    User.findById = origUserFindById;
    PlatformSetting.findOne = origSettingFindOne;
    AssistantConversation.findOne = origConvFindOne;
    if (origGroq !== undefined) process.env.GROQ_API_KEY = origGroq;
    if (origHf !== undefined) process.env.HF_TOKEN = origHf;
    invalidateAiAvailabilityCache();
  }
});

test('buildRoutineAudit flags skincare gaps, haircare gaps, and strong-active layering honestly', async () => {
  const emptyAudit = await buildRoutineAudit([]);
  assert.equal(emptyAudit.activeRoutineCount, 0);
  assert.equal(emptyAudit.totalSteps, 0);
  assert.deepEqual(emptyAudit.skincareGaps, []);
  assert.deepEqual(emptyAudit.haircareGaps, []);

  const audit = await buildRoutineAudit([
    {
      status: 'active',
      name: 'Morning Skincare',
      type: 'morning_skincare',
      timeOfDay: 'AM',
      steps: [
        { stepId: 's1', title: 'Salicylic Acid Serum', category: 'Exfoliant', productId: 'PROD003' },
        { stepId: 's2', title: 'Retinol Night Serum', category: 'Treatment' },
      ],
    },
    {
      status: 'active',
      name: 'Wash Day',
      type: 'hair_wash',
      timeOfDay: 'flexible',
      steps: [{ stepId: 'h1', title: 'Clarifying Shampoo', category: 'Shampoo' }],
    },
  ]);

  assert.equal(audit.activeRoutineCount, 2);
  assert.equal(audit.totalSteps, 3);
  assert.ok(audit.skincareGaps.some((g) => g.key === 'cleanser'));
  assert.ok(audit.skincareGaps.some((g) => g.key === 'moisturizer'));
  assert.ok(audit.skincareGaps.some((g) => g.key === 'sunscreen'));
  assert.ok(audit.haircareGaps.some((g) => g.key === 'conditioning'));
  assert.ok(audit.layeringNotes.some((n) => n.includes('active-style steps')));
});

test('generateAssistantReply skips personal profile/shelf context when includePersonalContext is false', async () => {
  const origSkin = SkinProfile.findOne;
  const origHair = HairProfile.findOne;
  const origSkinPlan = SkincarePlan.findOne;
  const origHairPlan = HaircarePlan.findOne;
  const origRoutines = TrackedRoutine.find;
  const origShelf = ShelfProduct.find;
  const origGoals = PersonalGoal.find;
  const origGroq = process.env.GROQ_API_KEY;
  const origHf = process.env.HF_TOKEN;
  delete process.env.GROQ_API_KEY;
  delete process.env.HF_TOKEN;

  let skinLoaded = false;
  SkinProfile.findOne = async () => {
    skinLoaded = true;
    return { skinType: { value: 'Dry', origin: 'self_reported' }, concerns: [] };
  };
  HairProfile.findOne = async () => null;
  SkincarePlan.findOne = async () => null;
  HaircarePlan.findOne = async () => null;
  TrackedRoutine.find = async () => [];
  ShelfProduct.find = async () => [];
  PersonalGoal.find = async () => [];

  try {
    const reply = await generateAssistantReply({
      message: 'Tell me about niacinamide',
      history: [],
      userId: randomUUID(),
      assistantMode: 'skin',
      includePersonalContext: false,
    });
    assert.equal(skinLoaded, false);
    assert.equal(reply.personalized, false);
    assert.equal(reply.sources.some((s) => s.sourceType === 'user_profile'), false);
  } finally {
    SkinProfile.findOne = origSkin;
    HairProfile.findOne = origHair;
    SkincarePlan.findOne = origSkinPlan;
    HaircarePlan.findOne = origHairPlan;
    TrackedRoutine.find = origRoutines;
    ShelfProduct.find = origShelf;
    PersonalGoal.find = origGoals;
    if (origGroq !== undefined) process.env.GROQ_API_KEY = origGroq;
    if (origHf !== undefined) process.env.HF_TOKEN = origHf;
  }
});
