const test = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';
process.env.RAG_DISABLE_PG_FTS = 'true';

const SkinProfile = require('../models/SkinProfile');
const HairProfile = require('../models/HairProfile');
const SkincarePlan = require('../models/SkincarePlan');
const HaircarePlan = require('../models/HaircarePlan');
const TrackedRoutine = require('../models/TrackedRoutine');
const ShelfProduct = require('../models/ShelfProduct');
const PersonalGoal = require('../models/PersonalGoal');
const {
  ASSISTANT_IDS,
  ASSISTANT_REGISTRY,
  isKnowledgeAllowedForAssistant,
} = require('../services/assistant/assistantRegistry');
const { retrieveHybridKnowledge } = require('../services/assistant/hybridRetriever');
const { loadAuthorizedPersonalContext } = require('../services/assistant/knowledgeRetrievalService');
const { buildAssistantSystemPrompt } = require('../services/assistant/assistantPrompt');

function query(value) {
  return {
    select() { return this; },
    sort() { return this; },
    then(resolve, reject) { return Promise.resolve(value).then(resolve, reject); },
  };
}

test('RAG V4 registry has three isolated assistants and versioned prompts', () => {
  assert.deepEqual(ASSISTANT_IDS, ['skin', 'hair', 'beauty']);
  for (const id of ASSISTANT_IDS) {
    assert.equal(ASSISTANT_REGISTRY[id].promptVersion, 'V4');
    assert.match(buildAssistantSystemPrompt(id), /RADIANTSKINCARE_RAG_PROMPT_V4/);
  }
});

test('RAG V4 filters specialist retrieval before ranking and preserves Beauty cross-domain retrieval', async () => {
  const skin = await retrieveHybridKnowledge({
    query: 'How do I care for an oily scalp and dry skin barrier?',
    assistantMode: 'skin',
    usePgFts: false,
  });
  assert.ok(skin.rankedChunks.every(({ chunk }) => isKnowledgeAllowedForAssistant(chunk, 'skin', { detectedDomain: skin.detectedDomain })));
  assert.ok(!skin.rankedChunks.some(({ chunk }) => chunk.domain === 'haircare'));

  const hair = await retrieveHybridKnowledge({
    query: 'How do I care for dry skin and high porosity hair?',
    assistantMode: 'hair',
    usePgFts: false,
  });
  assert.ok(hair.rankedChunks.every(({ chunk }) => isKnowledgeAllowedForAssistant(chunk, 'hair', { detectedDomain: hair.detectedDomain })));
  assert.ok(!hair.rankedChunks.some(({ chunk }) => chunk.domain === 'skincare'));

  const beauty = await retrieveHybridKnowledge({
    query: 'Compare a skincare routine with a haircare routine: what are the basic steps for each?',
    assistantMode: 'beauty',
    usePgFts: false,
  });
  assert.ok(beauty.rankedChunks.some(({ chunk }) => chunk.domain === 'skincare'));
  assert.ok(beauty.rankedChunks.some(({ chunk }) => chunk.domain === 'haircare'));
});

test('RAG V4 personal context is least-privilege by assistant', async () => {
  const originals = {
    skin: SkinProfile.findOne,
    hair: HairProfile.findOne,
    skinPlan: SkincarePlan.findOne,
    hairPlan: HaircarePlan.findOne,
    routines: TrackedRoutine.find,
    shelf: ShelfProduct.find,
    goals: PersonalGoal.find,
  };
  const calls = [];
  try {
    SkinProfile.findOne = () => { calls.push('skinProfile'); return query({ skinType: { value: 'Oily' }, concerns: [] }); };
    HairProfile.findOne = () => { calls.push('hairProfile'); return query({ hairType: { value: 'Wavy' } }); };
    SkincarePlan.findOne = () => { calls.push('skinPlan'); return query(null); };
    HaircarePlan.findOne = () => { calls.push('hairPlan'); return query(null); };
    TrackedRoutine.find = () => query([]);
    ShelfProduct.find = () => query([]);
    PersonalGoal.find = () => query([]);

    calls.length = 0;
    await loadAuthorizedPersonalContext('user-1', 'routine', 'skin', 'skincare');
    assert.ok(calls.includes('skinProfile'));
    assert.ok(!calls.includes('hairProfile'));
    assert.ok(!calls.includes('hairPlan'));

    calls.length = 0;
    await loadAuthorizedPersonalContext('user-1', 'routine', 'hair', 'haircare');
    assert.ok(calls.includes('hairProfile'));
    assert.ok(!calls.includes('skinProfile'));
    assert.ok(!calls.includes('skinPlan'));
  } finally {
    SkinProfile.findOne = originals.skin;
    HairProfile.findOne = originals.hair;
    SkincarePlan.findOne = originals.skinPlan;
    HaircarePlan.findOne = originals.hairPlan;
    TrackedRoutine.find = originals.routines;
    ShelfProduct.find = originals.shelf;
    PersonalGoal.find = originals.goals;
  }
});
