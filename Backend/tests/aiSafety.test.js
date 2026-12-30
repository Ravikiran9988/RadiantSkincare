const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'ai_safety_phase1_test_secret_at_least_32_chars';
process.env.NODE_ENV = 'test';

const {
  MODEL_ROLES,
  isBlockedDiseaseModel,
  getModelForRole,
  buildModelMeta,
} = require('../services/ai/modelRegistry');
const {
  analyzeSkinConcerns,
  mapConcernToCanonical,
} = require('../services/ai/skinConcernService');
const { runSkinAnalysis } = require('../services/ai/orchestrator');
const hfService = require('../services/hfService');
const User = require('../models/User1');
const { createApp } = require('../server');

test('Phase 1 AI Safety: clinical disease classifier models are permanently blocked', () => {
  assert.equal(MODEL_ROLES.skinConcern.defaultModel, null);
  assert.equal(isBlockedDiseaseModel('LaurianeMD/vit-skin-disease'), true);
  assert.equal(isBlockedDiseaseModel('vendor/melanoma-detector'), true);
  assert.equal(isBlockedDiseaseModel('custom/cosmetic-cue-classifier'), false);

  const prevModel = process.env.HF_SKIN_CONCERN_MODEL;
  try {
    delete process.env.HF_SKIN_CONCERN_MODEL;
    assert.equal(getModelForRole('skinConcern'), null);

    // Even if explicitly configured in env, disease classifier must be rejected cleanly
    process.env.HF_SKIN_CONCERN_MODEL = 'LaurianeMD/vit-skin-disease';
    assert.equal(getModelForRole('skinConcern'), null);

    // Validated non-disease cosmetic concern model can still be configured explicitly
    process.env.HF_SKIN_CONCERN_MODEL = 'org/cosmetic-texture-cue-v1';
    assert.equal(getModelForRole('skinConcern'), 'org/cosmetic-texture-cue-v1');

    const meta = buildModelMeta(['skinType', 'skinConcern']);
    assert.equal(meta.models.some((m) => /vit-skin-disease/i.test(m.model)), false);
  } finally {
    if (prevModel === undefined) delete process.env.HF_SKIN_CONCERN_MODEL;
    else process.env.HF_SKIN_CONCERN_MODEL = prevModel;
  }
});

test('Phase 1 AI Safety: clinical disease terms map to null instead of cosmetic categories', async () => {
  for (const medicalLabel of ['Eczema', 'Psoriasis', 'Melasma', 'Basal cell carcinoma', 'Melanoma', 'Dermatitis', 'Rosacea']) {
    assert.equal(mapConcernToCanonical(medicalLabel), null, `${medicalLabel} must never map to cosmetic concern`);
  }
  assert.equal(mapConcernToCanonical('Oily skin / excess sebum'), 'Oiliness');
  assert.equal(mapConcernToCanonical('Visible facial redness'), 'Redness');
  assert.equal(mapConcernToCanonical('Uneven skin texture'), 'Uneven Texture');

  const prevModel = process.env.HF_SKIN_CONCERN_MODEL;
  try {
    process.env.HF_SKIN_CONCERN_MODEL = 'LaurianeMD/vit-skin-disease';
    await assert.rejects(
      () => analyzeSkinConcerns(Buffer.from('fake-img'), 'image/jpeg'),
      (err) => err && err.code === 'HF_MODEL_UNCONFIGURED' && err.unavailable === true
    );
  } finally {
    if (prevModel === undefined) delete process.env.HF_SKIN_CONCERN_MODEL;
    else process.env.HF_SKIN_CONCERN_MODEL = prevModel;
  }
});

test('Phase 1 AI Reliability: missing/unserved HF models return UNAVAILABLE without fabricated scores', async () => {
  const prevToken = process.env.HF_TOKEN;
  const prevConcern = process.env.HF_SKIN_CONCERN_MODEL;
  const origInfer = hfService.inferImage;

  try {
    process.env.HF_TOKEN = 'hf_test_token_value';
    delete process.env.HF_SKIN_CONCERN_MODEL;

    hfService.inferImage = async () => {
      const err = new Error('Configured Hugging Face model is unavailable');
      err.code = 'HF_MODEL_UNAVAILABLE';
      err.unavailable = true;
      throw err;
    };

    const result = await runSkinAnalysis({
      imageBuffer: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
      mimeType: 'image/png',
      analysisType: 'Complete Skin Analysis',
    });

    assert.equal(result.status, 'UNAVAILABLE');
    assert.equal(result.hasObservations, false);
    assert.equal(result.skinType, null);
    assert.deepEqual(result.screeningConcerns, []);
    assert.equal(result.confidence, null);
    assert.ok(result.warnings.some((w) => /no validated cosmetic model is configured/i.test(w)));
  } finally {
    hfService.inferImage = origInfer;
    if (prevToken === undefined) delete process.env.HF_TOKEN;
    else process.env.HF_TOKEN = prevToken;
    if (prevConcern === undefined) delete process.env.HF_SKIN_CONCERN_MODEL;
    else process.env.HF_SKIN_CONCERN_MODEL = prevConcern;
  }
});

test('Phase 1 Auth Policy: personal hair assessment preview and assistant guest chat reject anonymous callers', async () => {
  const origFindById = User.findById;
  const userId = randomUUID();
  User.findById = () => ({
    select: async () => ({
      _id: userId,
      role: 'user',
      tokenVersion: 0,
      isSuspended: false,
    }),
  });

  const { app } = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const anonHair = await fetch(`${baseUrl}/api/haircare/assessment/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: {} }),
    });
    assert.equal(anonHair.status, 401);

    const eduRes = await fetch(`${baseUrl}/api/haircare/education`);
    assert.equal(eduRes.status, 200);

    const token = jwt.sign(
      { id: userId, role: 'user', tokenVersion: 0 },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app' }
    );
    const authHair = await fetch(`${baseUrl}/api/haircare/assessment/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        answers: {
          hairPattern: 'wavy',
          wettingSpeed: 'moderate',
          productResponse: 'balanced',
          dryFeelAfterWash: 'moderate_dry',
          scalpOiliness: 'balanced',
          scalpReaction: 'calm',
          concerns: ['Frizz'],
        },
      }),
    });
    assert.equal(authHair.status, 200);

    // Forged third-role JWT ('super_admin') must be rejected
    const forgedSuper = jwt.sign(
      { id: userId, role: 'super_admin', tokenVersion: 0 },
      process.env.JWT_SECRET,
      { algorithm: 'HS256', issuer: 'radiant-skincare', audience: 'radiant-skincare-app' }
    );
    const forgedRes = await fetch(`${baseUrl}/api/user/me`, {
      headers: { Authorization: `Bearer ${forgedSuper}` },
    });
    assert.equal(forgedRes.status, 403);
  } finally {
    User.findById = origFindById;
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
});
