const { getPublishedContent } = require('../engagement/curatedContentCatalog');
const { getUnifiedCatalog } = require('../productIntelligence/catalogSchema');
const { INGREDIENT_KB } = require('../productIntelligence/ingredientKnowledgeBase');
const { COMPATIBILITY_RULES } = require('../productIntelligence/compatibilityRulesEngine');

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

function tokenizeQuery(query) {
  return [...new Set(
    String(query || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'that', 'this', 'what', 'how', 'can', 'you', 'your', 'should', 'about', 'from', 'help', 'tell', 'have', 'does'].includes(w))
  )].slice(0, 10);
}

/**
 * Retrieves grounded, published internal knowledge across curated content,
 * Task 05 ingredients, Task 05 compatibility rules, and the unified catalog.
 * NEVER returns draft, review_needed, or archived content.
 */
async function retrievePublicKnowledge(query, intent = 'general') {
  const tokens = tokenizeQuery(query);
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

  // 1. Published educational content only
  const published = getPublishedContent();
  const scoredContent = published
    .map((item) => {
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
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  for (const { item } of scoredContent) {
    pushSource(
      {
        sourceType: 'content',
        sourceId: item.contentId,
        title: item.title,
        category: item.category,
        verificationStatus: item.evidenceLevel,
        lastReviewedAt: item.lastReviewedAt || null,
        link: '/discover',
      },
      `[Guide: ${item.title}] ${item.summary} ${item.body.slice(0, 260)}`
    );
  }

  // 2. Curated ingredient knowledge base (Task 05)
  const matchedIngredients = INGREDIENT_KB.filter((ing) => {
    const names = [ing.name, ...(ing.aliases || [])].map((n) => n.toLowerCase());
    return names.some((n) => String(query || '').toLowerCase().includes(n)) ||
      tokens.some((tok) => ing.id.includes(tok) || ing.name.toLowerCase().includes(tok));
  }).slice(0, 3);

  for (const ing of matchedIngredients) {
    pushSource(
      {
        sourceType: 'ingredient',
        sourceId: ing.id,
        title: ing.name,
        category: ing.category,
        verificationStatus: ing.evidenceLevel,
        lastReviewedAt: ing.lastReviewedAt || null,
        link: '/ingredients',
      },
      `[Ingredient: ${ing.name} (${ing.category})] Function: ${ing.generalFunction}. Precautions: ${ing.precautions || 'Follow label directions and patch test.'}`
    );
  }

  // 3. Compatibility rules when relevant
  if (intent === 'compatibility' || matchedIngredients.length >= 2) {
    const matchedIds = new Set(matchedIngredients.map((i) => i.id));
    const matchedRules = COMPATIBILITY_RULES.filter(
      (r) => matchedIds.has(r.pair[0]) && matchedIds.has(r.pair[1])
    ).slice(0, 2);
    for (const rule of matchedRules) {
      pushSource(
        {
          sourceType: 'compatibility_rule',
          sourceId: rule.id,
          title: `${rule.pair[0]} + ${rule.pair[1]} (${rule.classification})`,
          category: 'Ingredient compatibility',
          verificationStatus: rule.evidenceLevel,
          lastReviewedAt: rule.lastReviewedAt || null,
          link: '/intelligence?tab=compatibility',
        },
        `[Compatibility: ${rule.pair.join(' + ')}] ${rule.classification} — ${rule.explanation} Guidance: ${rule.usageGuidance}`
      );
    }
  }

  // 4. Unified catalog (non-branded formulation references — never invents prices/brands)
  let matchedProducts = [];
  if (intent === 'product' || intent === 'comparison' || intent === 'routine') {
    const catalog = await getUnifiedCatalog();
    matchedProducts = catalog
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
    matchedContent: scoredContent.map((x) => x.item),
    matchedIngredients,
    matchedProducts,
  };
}

/**
 * Loads ONLY the minimum relevant authorized personal context for authenticated users.
 * Strictly excludes private journal entries, photos, and patch-test notes by default.
 */
async function loadAuthorizedPersonalContext(userId, intent = 'general') {
  if (!userId) return { hasPersonalContext: false, summaryLines: [], sources: [], data: {} };

  const tasks = [
    SkinProfile.findOne({ userId }),
    HairProfile.findOne({ userId }),
  ];
  const needPlans = intent === 'routine' || intent === 'general' || intent === 'product' || intent === 'haircare';
  const needShelf = intent === 'product' || intent === 'ingredient' || intent === 'routine';
  const needGoals = intent === 'goal' || intent === 'routine';

  const [skinDoc, hairDoc, skinPlanDoc, hairPlanDoc, routinesDocs, shelfDocs, goalsDocs] = await Promise.all([
    ...tasks,
    needPlans ? SkincarePlan.findOne({ userId }) : null,
    needPlans ? HaircarePlan.findOne({ userId }) : null,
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

  if (skinPlan && (intent === 'routine' || intent === 'product')) {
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

  if (hairPlan && (intent === 'haircare' || intent === 'routine')) {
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
