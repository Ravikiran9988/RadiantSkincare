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

test('RAG V4 personal context is isolated for Skin, Hair, and Beauty queries', async () => {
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
  const fixtures = {
    skinProfile: { skinType: { value: 'Oily', origin: 'self_reported' }, concerns: [] },
    hairProfile: { hairType: { value: 'Wavy', origin: 'self_reported' }, porosity: { value: 'Medium' } },
    skinPlan: { version: 2, amSteps: [{}], pmSteps: [{}] },
    hairPlan: { version: 3, preferences: { washFrequencyPreference: 'twice weekly' } },
    routines: [
      { name: 'Skin AM', type: 'skincare' },
      { name: 'Hair Wash Day', type: 'haircare' },
      { name: 'Unscoped Custom', type: 'custom' },
    ],
    shelf: [
      { name: 'Face cleanser', domain: 'skincare' },
      { name: 'Hair conditioner', domain: 'haircare' },
      { name: 'Unclassified product', domain: 'other' },
    ],
    goals: [
      { title: 'Skin hydration', category: 'skincare' },
      { title: 'Hair length care', category: 'haircare' },
      { title: 'Unscoped goal', category: 'custom' },
    ],
  };

  try {
    SkinProfile.findOne = (filter) => { calls.push({ model: 'skinProfile', filter }); return query(fixtures.skinProfile); };
    HairProfile.findOne = (filter) => { calls.push({ model: 'hairProfile', filter }); return query(fixtures.hairProfile); };
    SkincarePlan.findOne = (filter) => { calls.push({ model: 'skinPlan', filter }); return query(fixtures.skinPlan); };
    HaircarePlan.findOne = (filter) => { calls.push({ model: 'hairPlan', filter }); return query(fixtures.hairPlan); };
    // Deliberately return mixed-domain rows to verify the in-memory guard too.
    TrackedRoutine.find = (filter) => { calls.push({ model: 'routines', filter }); return query(fixtures.routines); };
    ShelfProduct.find = (filter) => { calls.push({ model: 'shelf', filter }); return query(fixtures.shelf); };
    PersonalGoal.find = (filter) => { calls.push({ model: 'goals', filter }); return query(fixtures.goals); };

    calls.length = 0;
    const skin = await loadAuthorizedPersonalContext(
      'user-1', 'routine', 'skin', 'skincare', 'Build my skincare routine.'
    );
    assert.ok(calls.some((call) => call.model === 'skinProfile' && call.filter.userId === 'user-1'));
    assert.ok(!calls.some((call) => ['hairProfile', 'hairPlan'].includes(call.model)));
    assert.deepEqual(skin.data.hair, null);
    assert.ok(skin.summaryLines.some((line) => line.includes('Skin AM')));
    assert.ok(!skin.summaryLines.some((line) => line.includes('Hair Wash Day')));
    assert.ok(skin.summaryLines.some((line) => line.includes('Face cleanser')));
    assert.ok(!skin.summaryLines.some((line) => line.includes('Hair conditioner')));
    assert.ok(skin.summaryLines.some((line) => line.includes('Skin hydration')));
    assert.ok(!skin.summaryLines.some((line) => line.includes('Hair length care')));
    assert.deepEqual(calls.find((call) => call.model === 'routines').filter.type.$in, ['skincare']);
    assert.deepEqual(calls.find((call) => call.model === 'shelf').filter.domain.$in, ['skincare']);
    assert.deepEqual(calls.find((call) => call.model === 'goals').filter.category.$in, ['skincare']);

    calls.length = 0;
    const hair = await loadAuthorizedPersonalContext(
      'user-1', 'routine', 'hair', 'haircare', 'Build my haircare routine.'
    );
    assert.ok(calls.some((call) => call.model === 'hairProfile' && call.filter.userId === 'user-1'));
    assert.ok(!calls.some((call) => ['skinProfile', 'skinPlan'].includes(call.model)));
    assert.deepEqual(hair.data.skin, null);
    assert.ok(hair.summaryLines.some((line) => line.includes('Hair Wash Day')));
    assert.ok(!hair.summaryLines.some((line) => line.includes('Skin AM')));
    assert.ok(hair.summaryLines.some((line) => line.includes('Hair conditioner')));
    assert.ok(!hair.summaryLines.some((line) => line.includes('Face cleanser')));
    assert.ok(hair.summaryLines.some((line) => line.includes('Hair length care')));
    assert.ok(!hair.summaryLines.some((line) => line.includes('Skin hydration')));
    assert.deepEqual(calls.find((call) => call.model === 'routines').filter.type.$in, ['haircare']);

    calls.length = 0;
    const generalBeauty = await loadAuthorizedPersonalContext(
      'user-1', 'routine', 'beauty', 'beauty_general', 'How do I keep makeup tools clean?'
    );
    assert.ok(!calls.some((call) => ['skinProfile', 'hairProfile', 'skinPlan', 'hairPlan', 'routines', 'shelf', 'goals'].includes(call.model)));
    assert.deepEqual(generalBeauty.data, { skin: null, hair: null, skinPlan: null, hairPlan: null });
    assert.equal(generalBeauty.hasPersonalContext, false);

    calls.length = 0;
    const crossDomainBeauty = await loadAuthorizedPersonalContext(
      'user-1',
      'routine',
      'beauty',
      'beauty_general',
      'Compare my skincare routine with my haircare routine.'
    );
    assert.ok(calls.some((call) => call.model === 'skinProfile'));
    assert.ok(calls.some((call) => call.model === 'hairProfile'));
    assert.deepEqual(calls.find((call) => call.model === 'routines').filter.type.$in, ['skincare', 'haircare']);
    assert.deepEqual(calls.find((call) => call.model === 'shelf').filter.domain.$in, ['skincare', 'haircare']);
    assert.deepEqual(calls.find((call) => call.model === 'goals').filter.category.$in, ['skincare', 'haircare']);
    assert.ok(crossDomainBeauty.summaryLines.some((line) => line.includes('Skin AM')));
    assert.ok(crossDomainBeauty.summaryLines.some((line) => line.includes('Hair Wash Day')));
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
