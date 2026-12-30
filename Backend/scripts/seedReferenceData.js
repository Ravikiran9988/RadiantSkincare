/**
 * Idempotent reference-data seeder for Neon PostgreSQL (Task 10E).
 * Seeds ONLY verified repository reference data:
 *   - Unified non-branded formulation references (318+: 210 skincare + 24 everyday essentials + 84 haircare)
 *   - 231+ curated ingredient records (skincare, haircare, scalp care, formulation chemistry)
 *   - M:N product_ingredients links matched via collision-safe whole-term analyzer
 *   - 15 curated published educational content items
 *   - 8 optional curated challenges
 *
 * Usage:
 *   cd Backend && npm run db:seed
 */
require('dotenv').config();
const { eq } = require('drizzle-orm');
const { getDb, closePostgresPool } = require('../db/pool');
const {
  catalogProducts,
  ingredients,
  productIngredients,
  contentItems,
  challengeDefinitions,
} = require('../db/schema');
const { getUnifiedCatalog } = require('../services/productIntelligence/catalogSchema');
const {
  INGREDIENT_KB,
  listIngredientRecords,
} = require('../services/productIntelligence/ingredientKnowledgeBase');
const { matchIngredientToken } = require('../services/productIntelligence/ingredientAnalyzerService');
const { getPublishedContent } = require('../services/engagement/curatedContentCatalog');
const { getPublishedChallenges } = require('../services/engagement/curatedChallenges');

function normalizeToken(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

async function seedReferenceData() {
  if (!(process.env.DATABASE_URL || '').trim()) {
    throw new Error('DATABASE_URL is required to seed PostgreSQL.');
  }

  const db = getDb();
  const prods = await getUnifiedCatalog();
  const ings = listIngredientRecords();
  const conts = getPublishedContent();
  const chals = getPublishedChallenges();

  // 1. Seed ingredients first so we can map slugs -> UUIDs for M:N links
  const ingredientIdBySlug = new Map();
  let seededIngredients = 0;
  for (const ing of ings) {
    const slug = String(ing.id || normalizeToken(ing.name)).slice(0, 120);
    const skinMeta = {
      relevance: ing.skincareRelevance || null,
      skinTypeConsiderations: ing.skinTypeConsiderations || [],
      simpleExplanation: ing.simpleExplanation || ing.generalFunction || '',
      technicalDescription: ing.technicalDescription || '',
      cosmeticFunctions: ing.cosmeticFunctions || [],
      ingredientType: ing.ingredientType || 'other',
      subcategory: ing.subcategory || ing.category || '',
      domain: ing.domain || 'skincare',
      commonNames: ing.commonNames || [],
      commonUses: ing.commonUses || [],
      formulationContext: ing.formulationContext || '',
      usageGuidance: ing.usageGuidance || '',
      limitations: ing.limitations || [],
      sources: ing.sources || [],
      relatedIngredients: ing.relatedIngredients || [],
      verificationStatus: ing.verificationStatus || 'reference_curated',
    };
    const hairMeta = {
      relevance: ing.haircareRelevance || null,
      scalpRelevance: ing.scalpRelevance || null,
      hairTypeConsiderations: ing.hairTypeConsiderations || [],
      scalpTypeConsiderations: ing.scalpTypeConsiderations || [],
    };
    const cautionsText = Array.isArray(ing.precautions)
      ? ing.precautions.join(' ')
      : ing.precautions || ing.irritationConsiderations || null;

    const [row] = await db
      .insert(ingredients)
      .values({
        slug,
        name: String(ing.name || slug).slice(0, 160),
        inciName: ing.inciName ? String(ing.inciName).slice(0, 200) : String(ing.name || '').slice(0, 200),
        aliases: Array.isArray(ing.aliases) ? ing.aliases : [],
        category: ing.category ? String(ing.category).slice(0, 80) : null,
        functionSummary: ing.simpleExplanation || ing.generalFunction || null,
        skincareRelevance: skinMeta,
        haircareRelevance: hairMeta,
        cautions: cautionsText,
        evidenceLevel: ing.evidenceLevel ? String(ing.evidenceLevel).slice(0, 40) : null,
        sourceReference: ing.sourceReference || null,
        status: 'published',
        lastReviewedAt: ing.lastReviewedAt ? new Date(ing.lastReviewedAt) : null,
      })
      .onConflictDoUpdate({
        target: ingredients.slug,
        set: {
          name: String(ing.name || slug).slice(0, 160),
          inciName: ing.inciName ? String(ing.inciName).slice(0, 200) : String(ing.name || '').slice(0, 200),
          aliases: Array.isArray(ing.aliases) ? ing.aliases : [],
          category: ing.category ? String(ing.category).slice(0, 80) : null,
          functionSummary: ing.simpleExplanation || ing.generalFunction || null,
          skincareRelevance: skinMeta,
          haircareRelevance: hairMeta,
          cautions: cautionsText,
          evidenceLevel: ing.evidenceLevel ? String(ing.evidenceLevel).slice(0, 40) : null,
          sourceReference: ing.sourceReference || null,
          lastReviewedAt: ing.lastReviewedAt ? new Date(ing.lastReviewedAt) : null,
          updatedAt: new Date(),
        },
      })
      .returning({ id: ingredients.id });

    ingredientIdBySlug.set(slug, row.id);
    seededIngredients += 1;
  }

  // 2. Seed catalog products + M:N product_ingredients links
  let seededProducts = 0;
  let linkedPairs = 0;
  for (const p of prods) {
    const productCode = String(p.productId || '').slice(0, 64);
    if (!productCode) continue;
    const priceNum =
      typeof p.price === 'number' && Number.isFinite(p.price) ? p.price.toFixed(2) : null;

    const productMeta = {
      collection: p.collection || (p.isEverydayEssential ? 'everyday_essentials' : p.domain),
      subcategory: p.subcategory || null,
      formulationType: p.formulationType || null,
      texture: p.texture || null,
      routineTiming: p.routineTiming || null,
      usageFrequency: p.usageFrequency || null,
      patchTestGuidance: p.patchTestGuidance || null,
      limitations: Array.isArray(p.limitations) ? p.limitations : [],
      hairTypes: Array.isArray(p.hairTypes) ? p.hairTypes : [],
      porosities: Array.isArray(p.porosities) ? p.porosities : [],
      scalpTypes: Array.isArray(p.scalpTypes) ? p.scalpTypes : [],
      fragranceFree: p.claims?.fragranceFree?.value === true,
      beginnerFriendly: Boolean(p.beginnerFriendly),
      isEverydayEssential: Boolean(p.isEverydayEssential),
      isCompleteRoutine: Boolean(p.isCompleteRoutine),
      isPurchasable: Boolean(p.isPurchasable),
      dataSource: p.dataSource || null,
      verificationStatus: p.verificationStatus || 'unverified',
    };

    const [row] = await db
      .insert(catalogProducts)
      .values({
        productCode,
        domain: String(p.domain || 'skincare').slice(0, 24),
        recordType: p.isPurchasable ? 'retail_product' : 'formulation_reference',
        name: String(p.productName || productCode).slice(0, 180),
        brand: p.brand ? String(p.brand).slice(0, 140) : null,
        category: String(p.category || 'General').slice(0, 80),
        description: p.description || null,
        suitableSkinTypes: Array.isArray(p.skinTypes) ? p.skinTypes : [],
        targetConcerns: Array.isArray(p.concerns) ? p.concerns : [],
        usageInstructions: p.usageInstructions || null,
        precautions: Array.isArray(p.precautions)
          ? p.precautions.join(' ')
          : p.precautions || null,
        keyIngredients: Array.isArray(p.keyIngredients) ? p.keyIngredients : [],
        fullIngredients: Array.isArray(p.fullIngredientList) ? p.fullIngredientList : [],
        priceAmount: priceNum,
        priceCurrency: p.currency ? String(p.currency).slice(0, 8) : null,
        metadata: productMeta,
        status: 'published',
        verifiedAt: p.lastVerifiedAt ? new Date(p.lastVerifiedAt) : null,
      })
      .onConflictDoUpdate({
        target: catalogProducts.productCode,
        set: {
          name: String(p.productName || productCode).slice(0, 180),
          category: String(p.category || 'General').slice(0, 80),
          description: p.description || null,
          suitableSkinTypes: Array.isArray(p.skinTypes) ? p.skinTypes : [],
          targetConcerns: Array.isArray(p.concerns) ? p.concerns : [],
          usageInstructions: p.usageInstructions || null,
          precautions: Array.isArray(p.precautions)
            ? p.precautions.join(' ')
            : p.precautions || null,
          keyIngredients: Array.isArray(p.keyIngredients) ? p.keyIngredients : [],
          metadata: productMeta,
          updatedAt: new Date(),
        },
      })
      .returning({ id: catalogProducts.id });

    seededProducts += 1;

    const matchedIds = new Set();
    for (const rawIng of p.keyIngredients || []) {
      const m = matchIngredientToken(rawIng);
      if (m?.status === 'recognized' && m.ingredient?.id) {
        const ingId = ingredientIdBySlug.get(m.ingredient.id);
        if (ingId) matchedIds.add(ingId);
      }
    }
    // Sync M:N key-ingredient links cleanly so re-seeding after alias splits removes stale links.
    await db.delete(productIngredients).where(eq(productIngredients.productId, row.id));
    for (const ingId of matchedIds) {
      await db
        .insert(productIngredients)
        .values({ productId: row.id, ingredientId: ingId, isKey: true })
        .onConflictDoNothing();
      linkedPairs += 1;
    }
  }

  // 3. Seed published educational content items
  let seededContent = 0;
  for (const c of conts) {
    const contentCode = String(c.contentId || '').slice(0, 80);
    if (!contentCode) continue;
    await db
      .insert(contentItems)
      .values({
        contentCode,
        title: String(c.title || contentCode).slice(0, 200),
        category: String(c.category || 'education').slice(0, 64),
        topic: c.topic ? String(c.topic).slice(0, 80) : null,
        summary: c.summary || null,
        body: c.body || null,
        status: c.publicationStatus === 'published' ? 'published' : 'draft',
        evidenceLevel: c.evidenceLevel ? String(c.evidenceLevel).slice(0, 40) : null,
        sourceReference: c.sourceReference || null,
        metadata: {
          domain: c.domain || 'general',
          contentType: c.contentType || 'guide',
          tags: Array.isArray(c.tags) ? c.tags : [],
          skinTypes: Array.isArray(c.skinTypes) ? c.skinTypes : [],
          concerns: Array.isArray(c.concerns) ? c.concerns : [],
          hairTypes: Array.isArray(c.hairTypes) ? c.hairTypes : [],
          difficulty: c.difficulty || 'beginner',
        },
        publishedAt: c.lastReviewedAt ? new Date(c.lastReviewedAt) : new Date(),
      })
      .onConflictDoUpdate({
        target: contentItems.contentCode,
        set: {
          title: String(c.title || contentCode).slice(0, 200),
          summary: c.summary || null,
          body: c.body || null,
          updatedAt: new Date(),
        },
      });
    seededContent += 1;
  }

  // 4. Seed published challenges
  let seededChallenges = 0;
  for (const ch of chals) {
    const challengeCode = String(ch.challengeId || '').slice(0, 80);
    if (!challengeCode) continue;
    await db
      .insert(challengeDefinitions)
      .values({
        challengeCode,
        title: String(ch.title || challengeCode).slice(0, 180),
        description: ch.description || null,
        category: ch.category ? String(ch.category).slice(0, 40) : null,
        durationDays: Number(ch.durationDays) || 7,
        status: 'active',
        metadata: {
          activities: Array.isArray(ch.activities) ? ch.activities : [],
          completionCriteria: ch.completionCriteria || null,
          relatedContentIds: Array.isArray(ch.relatedContentIds) ? ch.relatedContentIds : [],
        },
      })
      .onConflictDoUpdate({
        target: challengeDefinitions.challengeCode,
        set: {
          title: String(ch.title || challengeCode).slice(0, 180),
          description: ch.description || null,
        },
      });
    seededChallenges += 1;
  }

  console.log('Reference seed complete:', {
    ingredients: seededIngredients,
    catalogProducts: seededProducts,
    productIngredientLinks: linkedPairs,
    contentItems: seededContent,
    challengeDefinitions: seededChallenges,
  });
}

seedReferenceData()
  .catch((err) => {
    console.error('Seed failed:', err?.code || '', err?.message || 'Unknown error');
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePostgresPool().catch(() => {});
  });
