const test = require('node:test');
const assert = require('node:assert/strict');

const { validateUploadedImage } = require('../services/skin/imageValidationService');
const {
  buildRoutineAudit,
  buildAdherenceSummary,
} = require('../services/routineManagement/routineService');
const { buildProgressInsights } = require('../services/journal/progressInsightsService');
const { retrieveHybridKnowledge } = require('../services/assistant/hybridRetriever');
const { generateAssistantReply } = require('../services/assistant/assistantOrchestrator');

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489' +
    '0000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

test('validateUploadedImage rejects MIME/extension vs magic-byte mismatch', () => {
  const res = validateUploadedImage({
    buffer: TINY_PNG,
    mimetype: 'image/jpeg',
    originalname: 'spoof.jpg',
    size: TINY_PNG.length,
  });
  assert.equal(res.valid, false);
  assert.equal(res.code, 'TYPE_MISMATCH');
  assert.ok(Array.isArray(res.errors) && res.errors.length >= 1);
});

test('buildRoutineAudit detects gaps, duplicate categories, active overlap & includes limitations', async () => {
  const audit = await buildRoutineAudit([
    {
      _id: 'r1',
      name: 'PM Skincare',
      type: 'skincare',
      status: 'active',
      timeOfDay: 'PM',
      steps: [
        { stepId: 's1', title: 'Glycolic Acid Exfoliant', category: 'Exfoliant', timeOfDay: 'PM' },
        { stepId: 's2', title: 'Salicylic Acid Serum', category: 'Exfoliant', timeOfDay: 'PM' },
      ],
    },
  ]);

  assert.equal(audit.activeRoutineCount, 1);
  assert.ok(audit.skincareGaps.some((g) => g.key === 'cleanser'));
  assert.ok(audit.skincareGaps.some((g) => g.key === 'moisturizer'));
  assert.ok(audit.skincareGaps.some((g) => g.key === 'sunscreen'));
  assert.equal(audit.strongActiveSteps.length, 2);
  assert.ok(audit.duplicateCategories.some((c) => c.category === 'exfoliant' && c.count === 2));
});

test('buildAdherenceSummary computes honest percentages & returns null when unscheduled', () => {
  const empty = buildAdherenceSummary([], [], 'UTC', new Date('2027-01-01T12:00:00Z'));
  assert.equal(empty.last7Days.adherencePct, null);
  assert.equal(empty.streakDays, 0);

  const routines = [
    {
      _id: 'r1',
      name: 'AM',
      type: 'skincare',
      status: 'active',
      timeOfDay: 'AM',
      scheduledDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      steps: [{ stepId: 's1', title: 'Cleanser' }],
    },
  ];
  const logs = [
    { routineId: 'r1', stepId: 's1', dateKey: '2027-01-01', status: 'completed' },
    { routineId: 'r1', stepId: 's1', dateKey: '2026-12-31', status: 'completed' },
  ];
  const summary = buildAdherenceSummary(routines, logs, 'UTC', new Date('2027-01-01T12:00:00Z'));
  assert.equal(summary.streakDays, 2);
  assert.equal(summary.last7Days.scheduledSteps, 7);
  assert.equal(summary.last7Days.completedSteps, 2);
  assert.equal(summary.last7Days.adherencePct, 29);
});

test('buildProgressInsights emits descriptive non-causal weeklyReport', () => {
  const out = buildProgressInsights({
    routines: [{ _id: 'r1', type: 'skincare', timeOfDay: 'AM' }],
    routineLogs: [
      { routineId: 'r1', dateKey: '2027-01-01', status: 'completed' },
      { routineId: 'r1', dateKey: '2026-12-23', status: 'completed' },
    ],
    productExperiences: [
      { id: 'p1', productName: 'Gentle Gel Cleanser', startedDate: '2026-12-30', domain: 'skincare', status: 'active' },
    ],
    now: new Date('2027-01-01T12:00:00Z'),
  });
  assert.ok(out.weeklyReport);
  assert.equal(out.weeklyReport.routineAdherence.completedSteps, 1);
  assert.equal(out.weeklyReport.routineAdherence.previousWeekCompletedSteps, 1);
  assert.equal(out.weeklyReport.introducedProducts.length, 1);
  assert.match(out.weeklyReport.notice, /does not conclude that any product caused/i);
});

test('RAG V4 rejects out-of-vocabulary pseudo-scientific query (mk-02)', async () => {
  const prevFlag = process.env.RAG_DISABLE_PG_FTS;
  process.env.RAG_DISABLE_PG_FTS = 'true';
  try {
    const res = await retrieveHybridKnowledge({
      query: 'Explain quantum photonic epidermis teleportation creams.',
      assistantMode: 'skin',
      usePgFts: false,
    });
    assert.equal(res.missingKnowledge, true);
    assert.equal(res.rankedChunks.length, 0);
  } finally {
    if (prevFlag === undefined) delete process.env.RAG_DISABLE_PG_FTS;
    else process.env.RAG_DISABLE_PG_FTS = prevFlag;
  }
});

test('generateAssistantReply provides grounded suggestedFollowUps without LLM keys', async () => {
  const prevGroq = process.env.GROQ_API_KEY;
  const prevHf = process.env.HF_TOKEN;
  delete process.env.GROQ_API_KEY;
  delete process.env.HF_TOKEN;
  try {
    const reply = await generateAssistantReply({
      message: 'What does niacinamide do in skincare?',
      assistantMode: 'skin',
      includePersonalContext: false,
    });
    assert.equal(reply.status, 'completed');
    assert.ok(Array.isArray(reply.suggestedFollowUps) && reply.suggestedFollowUps.length >= 1);
    assert.equal(reply.citationValidation.valid, true);
  } finally {
    if (prevGroq !== undefined) process.env.GROQ_API_KEY = prevGroq;
    if (prevHf !== undefined) process.env.HF_TOKEN = prevHf;
  }
});
