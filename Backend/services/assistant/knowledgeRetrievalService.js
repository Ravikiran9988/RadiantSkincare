const { getPublishedContent } = require('../engagement/curatedContentCatalog');
const { getUnifiedCatalog } = require('../productIntelligence/catalogSchema');
const { tokenizeQuery, retrieveHybridKnowledge } = require('./hybridRetriever');
const {
  normalizeAssistantId,
  isKnowledgeAllowedForAssistant,
  isProductAllowedForAssistant,
} = require('./assistantRegistry');

const SkinProfile = require('../../models/SkinProfile');
const HairProfile = require('../../models/HairProfile');
const SkincarePlan = require('../../models/SkincarePlan');
const HaircarePlan = require('../../models/HaircarePlan');
const TrackedRoutine = require('../../models/TrackedRoutine');
const ShelfProduct = require('../../models/ShelfProduct');
const PersonalGoal = require('../../models/PersonalGoal');

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

function mapChunkSourceType(chunk) {
  if (chunk.domain === 'compatibility') return 'compatibility_rule';
  if (chunk.knowledgeId.startsWith('ing:')) return 'ingredient';
  if (chunk.knowledgeId.startsWith('curated:')) return 'content';
  if (chunk.knowledgeId.startsWith('lesson:')) return 'learning_lesson';
  return 'knowledge_guide';
}

function formatChunkSnippet(chunk) {
  if (chunk.domain === 'compatibility') return chunk.text.slice(0, 700);
  if (chunk.knowledgeId.startsWith('ing:')) return `[Ingredient: ${chunk.title}] ${chunk.text.slice(0, 700)}`;
  if (chunk.knowledgeId.startsWith('lesson:')) return `[Lesson: ${chunk.title}] ${chunk.text.slice(0, 700)}`;
  return `[Guide: ${chunk.title}] ${chunk.text.slice(0, 700)}`;
}

/**
 * Retrieves grounded, approved-only internal knowledge across:
 * - Structured Beauty, Skin & Hair guides (RAG V3)
 * - 231 curated cosmetic ingredients (exact INCI & alias matching)
 * - 40 ingredient compatibility rules
 * - 15 published Discover curated guides
 * - 280 published Learning Hub lessons
 * - Non-branded unified catalog references (when product/comparison/routine intent)
 *
 * NEVER returns draft, review_needed, or archived content.
 */
async function retrievePublicKnowledge(query, intent = 'general', options = {}) {
  const { assistantMode = 'beauty', history = [] } = options || {};
  const safeMode = normalizeAssistantId(assistantMode);
  const hybrid = await retrieveHybridKnowledge({
    query,
    intent,
    assistantMode: safeMode,
    history,
    topK: 6,
  });

  const tokens = tokenizeQuery(hybrid.resolvedQuery || query);
  const sources = [];
  const knowledgeSnippets = [];
  const seenKeys = new Set();

  const pushSource = (src, snippet) => {
    const key = `${src.sourceType}:${src.sourceId}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    sources.push(src);
    if (snippet) knowledgeSnippets.push(snippet);
  };

  // 1. Always collect matching published Discover curated guides for action proposals
  const published = getPublishedContent().filter((c) => c.publicationStatus === 'published');
  const matchedContent = published
    .map((item) => {
      const mappedDomain = item.domain === 'self_care' ? 'beauty_general' : item.domain || 'published_education';
      if (!isKnowledgeAllowedForAssistant({
        domain: mappedDomain,
        metadata: { contentDomain: item.domain },
      }, safeMode, { detectedDomain: hybrid.detectedDomain })) return null;
      const hay = [item.title, item.summary, item.category, item.topic, ...(item.tags || [])]
        .join(' ')
        .toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 2;
      }
      if (intent === 'haircare' && item.domain === 'haircare') score += 1;
      if (intent === 'routine' && (item.topic === 'routine-building' || item.topic === 'habits')) score += 2;
      if (intent === 'patch_test' && item.topic === 'patch-testing') score += 3;
      return { item, score };
    })
    .filter(Boolean)
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.item);

  // 2. Push hybrid-ranked verified chunks first (exact compatibility rules, ingredients, guides, lessons)
  for (const { chunk } of hybrid.rankedChunks) {
    const sourceType = mapChunkSourceType(chunk);
    const sourceId = chunk.knowledgeId.includes(':')
      ? chunk.knowledgeId.split(':').slice(1).join(':')
      : chunk.knowledgeId;
    pushSource(
      {
        sourceType,
        sourceId,
        title: chunk.title,
        category: chunk.category,
        domain: chunk.domain,
        verificationStatus: chunk.evidenceLevel || chunk.verificationStatus,
        lastReviewedAt: chunk.lastReviewedAt || null,
        link: chunk.internalLink || '/learn',
        sourceUrl: chunk.sourceUrl || null,
        sourceName: chunk.sourceName || null,
      },
      formatChunkSnippet(chunk)
    );
  }

  // 3. Unified catalog formulation references (non-branded — never invents prices/brands)
  let matchedProducts = [];
  if ((intent === 'product' || intent === 'comparison' || intent === 'routine') && tokens.length > 0) {
    const catalog = await getUnifiedCatalog();
    matchedProducts = catalog
      .filter((p) => isProductAllowedForAssistant(p, safeMode, { detectedDomain: hybrid.detectedDomain }))
      .map((p) => {
        const hay = [p.productName, p.category, p.description, ...(p.keyIngredients || [])]
          .join(' ')
          .toLowerCase();
        let score = 0;
        for (const tok of tokens) {
          if (hay.includes(tok)) score += 2;
        }
        return { p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((x) => x.p);

    for (const prod of matchedProducts) {
      pushSource(
        {
          sourceType: 'product',
          sourceId: prod.productId,
          title: prod.productName,
          category: prod.category,
          domain: prod.domain || 'skincare',
          verificationStatus: prod.verificationStatus,
          lastReviewedAt: null,
          link: `/products/${encodeURIComponent(prod.productId)}`,
        },
        `[Formulation Reference: ${prod.productName} (${prod.category}, ${prod.productId})] ${prod.description} Key ingredients: ${(prod.keyIngredients || []).join(', ') || 'Not listed'}. (Non-branded reference; price unavailable.)`
      );
    }
  }

  return {
    sources: sources.slice(0, 6),
    snippets: knowledgeSnippets.slice(0, 6),
    matchedContent,
    matchedIngredients: hybrid.matchedIngredients,
    matchedCompatibilityRules: hybrid.matchedCompatibilityRules,
    matchedProducts,
    detectedDomain: hybrid.detectedDomain,
    resolvedQuery: hybrid.resolvedQuery,
    usedPgFts: hybrid.usedPgFts,
    retrievalConfidence: hybrid.retrievalConfidence,
    missingKnowledge: hybrid.missingKnowledge,
  };
}

/**
 * Loads ONLY the minimum relevant authorized personal context for authenticated users.
 * Strictly excludes private journal entries, photos, and patch-test notes by default.
 */
async function loadAuthorizedPersonalContext(userId, intent = 'general', assistantMode = 'beauty', detectedDomain = '') {
  if (!userId) return { hasPersonalContext: false, summaryLines: [], sources: [], data: {} };

  const safeMode = normalizeAssistantId(assistantMode);
  const includeSkin = safeMode === 'skin' || (safeMode === 'beauty' && detectedDomain !== 'haircare');
  const includeHair = safeMode === 'hair' || (safeMode === 'beauty' && detectedDomain !== 'skincare');
  const needPlans = intent === 'routine' || intent === 'general' || intent === 'product' || intent === 'haircare' || intent === 'scalp';
  const needShelf = intent === 'product' || intent === 'ingredient' || intent === 'routine';
  const needGoals = intent === 'goal' || intent === 'routine';

  const [skinDoc, hairDoc, skinPlanDoc, hairPlanDoc, routinesDocs, shelfDocs, goalsDocs] = await Promise.all([
    includeSkin ? SkinProfile.findOne({ userId }) : null,
    includeHair ? HairProfile.findOne({ userId }) : null,
    includeSkin && needPlans ? SkincarePlan.findOne({ userId }) : null,
    includeHair && needPlans ? HaircarePlan.findOne({ userId }) : null,
    needPlans ? TrackedRoutine.find({ userId, status: 'active' }) : [],
    needShelf ? ShelfProduct.find({ userId, status: 'using' }) : [],
    needGoals ? PersonalGoal.find({ userId, status: 'active' }) : [],
  ]);

  const skin = toPlain(skinDoc);
  const hair = toPlain(hairDoc);
  const skinPlan = toPlain(skinPlanDoc);
  const hairPlan = toPlain(hairPlanDoc);
  const summaryLines = [];
  const sources = [];

  if (skin?.skinType?.value && skin.skinType.value !== 'Unknown') {
    const concerns = Array.isArray(skin.concerns) ? skin.concerns.map((c) => c.value).filter(Boolean) : [];
    summaryLines.push(
      `Saved skin profile: ${skin.skinType.value}${concerns.length ? ` (concerns: ${concerns.join(', ')})` : ''}.`
    );
    sources.push({
      sourceType: 'user_profile',
      sourceId: 'skin-profile',
      title: 'Your Saved Skin Profile',
      category: 'Personal context',
      verificationStatus: skin.skinType.origin || 'self_reported',
      lastReviewedAt: null,
      link: '/dashboard',
    });
  }

  if (hair?.hairType?.value && hair.hairType.value !== 'Unknown') {
    summaryLines.push(
      `Saved hair profile: ${hair.hairType.value}, porosity: ${hair.porosity?.value || 'Unknown'}, scalp: ${hair.scalpType?.value || 'Unknown'}.`
    );
    sources.push({
      sourceType: 'user_profile',
      sourceId: 'hair-profile',
      title: 'Your Saved Hair Profile',
      category: 'Personal context',
      verificationStatus: hair.hairType.origin || 'self_reported',
      lastReviewedAt: null,
      link: '/haircare',
    });
  }

  if (skinPlan && includeSkin && (intent === 'routine' || intent === 'product')) {
    summaryLines.push(
      `Saved skincare plan (v${skinPlan.version || 1}): ${(skinPlan.amSteps || []).length} AM step(s), ${(skinPlan.pmSteps || []).length} PM step(s).`
    );
    sources.push({
      sourceType: 'plan',
      sourceId: 'skincare-plan',
      title: `Your Skincare Plan (v${skinPlan.version || 1})`,
      category: 'Personal plan',
      verificationStatus: 'saved',
      lastReviewedAt: null,
      link: '/skincare-plan',
    });
  }

  if (hairPlan && includeHair && (intent === 'haircare' || intent === 'scalp' || intent === 'routine')) {
    summaryLines.push(
      `Saved haircare plan (v${hairPlan.version || 1}): wash frequency "${hairPlan.preferences?.washFrequencyPreference || 'flexible'}".`
    );
    sources.push({
      sourceType: 'plan',
      sourceId: 'haircare-plan',
      title: `Your Haircare Plan (v${hairPlan.version || 1})`,
      category: 'Personal plan',
      verificationStatus: 'saved',
      lastReviewedAt: null,
      link: '/haircare-plan',
    });
  }

  if (Array.isArray(routinesDocs) && routinesDocs.length > 0 && intent === 'routine') {
    summaryLines.push(
      `Active tracked routines: ${routinesDocs.slice(0, 4).map((r) => `${r.name} (${r.type})`).join(', ')}.`
    );
  }

  if (Array.isArray(shelfDocs) && shelfDocs.length > 0 && needShelf) {
    summaryLines.push(
      `Products currently on your shelf: ${shelfDocs.slice(0, 6).map((s) => s.name).join(', ')}.`
    );
  }

  if (Array.isArray(goalsDocs) && goalsDocs.length > 0 && needGoals) {
    summaryLines.push(
      `Active goals: ${goalsDocs.slice(0, 4).map((g) => g.title).join(', ')}.`
    );
  }

  return {
    hasPersonalContext: summaryLines.length > 0,
    summaryLines,
    sources,
    data: { skin, hair, skinPlan, hairPlan },
  };
}

module.exports = {
  tokenizeQuery,
  retrievePublicKnowledge,
  loadAuthorizedPersonalContext,
};
