/**
 * Validates the canonical RadiantSkincare ingredient knowledge base for:
 *   - Volume targets (>= 150 total, >= 100 skincare, >= 60 haircare/scalp)
 *   - Unique IDs, INCI names, and collision-free aliases
 *   - Required schema fields (evidence level, sources with http(s) URLs, review date)
 *   - Prohibited medical diagnosis / guaranteed hair regrowth claims
 *   - Product-to-ingredient match coverage across the 318-item canonical catalogue
 *
 * Usage:
 *   cd Backend && node scripts/validateIngredients.js
 */
const {
  INGREDIENT_KB,
  EVIDENCE_LEVELS,
  getIngredientStats,
} = require('../services/productIntelligence/ingredientKnowledgeBase');
const { getUnifiedCatalog } = require('../services/productIntelligence/catalogSchema');
const { matchIngredientToken } = require('../services/productIntelligence/ingredientAnalyzerService');

const PROHIBITED_CLAIM_RE =
  /\b(cures?\s+(?:acne|eczema|psoriasis|alopecia|dandruff|cancer|disease)|guaranteed?\s+(?:hair\s+)?regrowth|reverses?\s+(?:permanent\s+)?hair\s+loss|diagnoses?\s+(?:skin|scalp|medical))/i;

async function main() {
  const issues = [];
  const stats = getIngredientStats();

  if (stats.totalIngredients < 150) issues.push(`Expected >= 150 ingredients, got ${stats.totalIngredients}`);
  if (stats.skincareCount < 100) issues.push(`Expected >= 100 skincare-relevant ingredients, got ${stats.skincareCount}`);
  if (stats.haircareCount < 60) issues.push(`Expected >= 60 haircare/scalp ingredients, got ${stats.haircareCount}`);

  const seenIds = new Set();
  const seenInci = new Map();
  const aliasOwner = new Map();

  for (const item of INGREDIENT_KB) {
    if (!item.id || !/^[a-z0-9-]+$/.test(item.id)) issues.push(`Invalid ID: ${item.id}`);
    if (seenIds.has(item.id)) issues.push(`Duplicate ID: ${item.id}`);
    seenIds.add(item.id);

    if (!item.name || !item.inciName || !item.category || !item.simpleExplanation) {
      issues.push(`Missing essential field on ${item.id}`);
    }
    if (!EVIDENCE_LEVELS.includes(item.evidenceLevel)) {
      issues.push(`Invalid evidenceLevel "${item.evidenceLevel}" on ${item.id}`);
    }
    if (!item.lastReviewedAt || !/^\d{4}-\d{2}-\d{2}$/.test(item.lastReviewedAt)) {
      issues.push(`Invalid lastReviewedAt "${item.lastReviewedAt}" on ${item.id}`);
    }
    if (!Array.isArray(item.sources) || item.sources.length === 0) {
      issues.push(`Missing sources on ${item.id}`);
    } else {
      for (const s of item.sources) {
        if (!s.title) issues.push(`Source missing title on ${item.id}`);
        if (s.url && !/^https?:\/\//i.test(s.url)) issues.push(`Invalid source URL "${s.url}" on ${item.id}`);
      }
    }

    const inciKey = String(item.inciName || '').trim().toLowerCase();
    if (seenInci.has(inciKey)) {
      issues.push(`Duplicate INCI "${inciKey}" between ${seenInci.get(inciKey)} and ${item.id}`);
    }
    seenInci.set(inciKey, item.id);

    for (const alias of item.aliases || []) {
      const ak = String(alias).trim().toLowerCase();
      if (!ak) continue;
      if (aliasOwner.has(ak) && aliasOwner.get(ak) !== item.id) {
        issues.push(`Duplicate alias "${ak}" between ${aliasOwner.get(ak)} and ${item.id}`);
      }
      aliasOwner.set(ak, item.id);
    }

    const copy = [
      item.simpleExplanation,
      item.technicalDescription,
      item.usageGuidance,
      item.skincareRelevance,
      item.haircareRelevance,
      item.scalpRelevance,
    ]
      .filter(Boolean)
      .join(' ');
    if (PROHIBITED_CLAIM_RE.test(copy)) {
      issues.push(`Prohibited medical/regrowth claim detected on ${item.id}`);
    }
  }

  const catalog = await getUnifiedCatalog({ includeDb: false });
  let totalLinks = 0;
  let matchedLinks = 0;
  const unmatchedTokens = new Set();
  for (const p of catalog) {
    if (p.isCompleteRoutine) continue;
    for (const tok of p.keyIngredients || []) {
      totalLinks += 1;
      const m = matchIngredientToken(tok);
      if (m?.status === 'recognized') matchedLinks += 1;
      else unmatchedTokens.add(tok);
    }
  }

  console.log('=== INGREDIENT KNOWLEDGE BASE VALIDATION ===');
  console.log(`Total distinct ingredients: ${stats.totalIngredients}`);
  console.log(`Skincare-relevant: ${stats.skincareCount} | Haircare/Scalp-relevant: ${stats.haircareCount} | Both: ${stats.bothCount}`);
  console.log('Category distribution:', stats.categoryCounts);
  console.log('Evidence distribution:', stats.evidenceCounts);
  console.log(`Catalog key-ingredient match: ${matchedLinks}/${totalLinks} (${Math.round((matchedLinks / totalLinks) * 100)}%)`);
  if (unmatchedTokens.size > 0) {
    console.log('Generic/unmatched catalog labels:', [...unmatchedTokens].sort().join(' | '));
  }

  if (issues.length > 0) {
    console.error('\nValidation FAILED:');
    for (const err of issues) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log('\n✓ All ingredient knowledge base validation checks passed.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
