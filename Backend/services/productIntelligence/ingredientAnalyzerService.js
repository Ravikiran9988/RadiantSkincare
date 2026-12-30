const { INGREDIENT_KB, getEvidenceMeta } = require('./ingredientKnowledgeBase');

const MAX_RAW_LENGTH = 5000;
const MAX_TOKENS = 120;

const AMBIGUOUS_TERMS = new Map([
  [
    'alcohol',
    'Standalone "alcohol" is ambiguous: fatty alcohols (cetyl/cetearyl/stearyl) are gentle emollients, whereas denatured alcohol/ethanol can feel drying.',
  ],
  [
    'oil',
    'Standalone "oil" does not identify the specific botanical, mineral, or essential oil used.',
  ],
  [
    'acid',
    'Standalone "acid" could refer to gentle humectants (hyaluronic acid) or exfoliating acids (glycolic/salicylic acid).',
  ],
  [
    'vitamin',
    'Standalone "vitamin" does not specify which vitamin or derivative is present.',
  ],
  [
    'extract',
    'Standalone "extract" does not identify the botanical source.',
  ],
  [
    'paraben',
    'Standalone "paraben" does not specify the exact preservative molecule.',
  ],
  [
    'sulfate',
    'Standalone "sulfate" does not distinguish milder vs stronger cleansing surfactants.',
  ],
  [
    'silicone',
    'Standalone "silicone" does not specify which silicone polymer is used.',
  ],
  [
    'peptide',
    'Standalone "peptide" does not specify the exact peptide complex or role.',
  ],
]);

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeToken(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ') // strip parenthetical qualifiers for lookup only (never infer concentration)
    .replace(/\b\d+(?:\.\d+)?\s*(?:–|-|to)?\s*\d*(?:\.\d+)?\s*%/g, ' ') // strip stated % from matching only
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function containsWholeTerm(haystack, needle) {
  if (!haystack || !needle) return false;
  return new RegExp(`(?:^|\\s)${escapeRegex(needle)}(?:$|\\s)`).test(haystack);
}

// Build longest-alias-first index so specific terms always beat short aliases (e.g., "alpha arbutin" > "pha").
const ALIAS_INDEX = (() => {
  const pairs = [];
  for (const entry of INGREDIENT_KB) {
    pairs.push({ entry, term: normalizeToken(entry.name) });
    if (entry.inciName) pairs.push({ entry, term: normalizeToken(entry.inciName) });
    for (const cn of entry.commonNames || []) {
      const t = normalizeToken(cn);
      if (t) pairs.push({ entry, term: t });
    }
    for (const alias of entry.aliases || []) {
      const t = normalizeToken(alias);
      if (t) pairs.push({ entry, term: t });
    }
  }
  return pairs
    .filter((p) => p.term.length >= 2)
    .sort((a, b) => b.term.length - a.term.length);
})();

function matchIngredientToken(rawToken) {
  const cleanedRaw = String(rawToken || '').trim().replace(/^[-*•\d.)\s]+/, '').trim();
  if (!cleanedRaw) return null;

  const norm = normalizeToken(cleanedRaw);
  if (!norm) return null;

  if (AMBIGUOUS_TERMS.has(norm)) {
    return {
      status: 'ambiguous',
      rawInput: cleanedRaw,
      normalized: norm,
      reason: AMBIGUOUS_TERMS.get(norm),
    };
  }

  for (const { entry, term } of ALIAS_INDEX) {
    if (entry.id === 'zinc' && norm.includes('zinc oxide')) continue;
    if (containsWholeTerm(norm, term)) {
      return {
        status: 'recognized',
        rawInput: cleanedRaw,
        normalized: norm,
        ingredient: entry,
      };
    }
  }

  // Fallback for Zinc Oxide if mineral-uv-filters vs zinc-oxide lookup ever differs.
  if (norm === 'zinc oxide' || norm.includes('zinc oxide')) {
    const zox =
      INGREDIENT_KB.find((i) => i.id === 'zinc-oxide') ||
      INGREDIENT_KB.find((i) => i.id === 'mineral-uv-filters');
    if (zox) {
      return { status: 'recognized', rawInput: cleanedRaw, normalized: norm, ingredient: zox };
    }
  }

  return {
    status: 'unknown',
    rawInput: cleanedRaw,
    normalized: norm,
    reason: 'Not present in the curated RadiantSkincare ingredient knowledge base.',
  };
}

function splitIngredientList(rawText) {
  return String(rawText || '')
    .split(/[,\n;\r•]+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, MAX_TOKENS);
}

/**
 * Analyzes a pasted or catalog ingredient list without inferring concentrations,
 * assigning unvalidated safety scores, or claiming complete formulation knowledge.
 */
function analyzeIngredientList(rawInput, { domain = 'both', userExclusions = [] } = {}) {
  const isString = typeof rawInput === 'string';
  const isArray = Array.isArray(rawInput);
  if (!isString && !isArray) {
    return { valid: false, error: 'Ingredient list must be text or an array of ingredient names.' };
  }

  const combinedText = isArray
    ? rawInput.filter((item) => typeof item === 'string').join(', ')
    : rawInput;

  if (!combinedText.trim()) {
    return { valid: false, error: 'Please paste or enter at least one ingredient name.' };
  }
  if (combinedText.length > MAX_RAW_LENGTH) {
    return { valid: false, error: `Ingredient list must be ${MAX_RAW_LENGTH} characters or fewer.` };
  }

  const tokens = isArray
    ? rawInput.filter((item) => typeof item === 'string' && item.trim()).slice(0, MAX_TOKENS)
    : splitIngredientList(combinedText);

  if (tokens.length === 0) {
    return { valid: false, error: 'No readable ingredient names were found.' };
  }

  const recognized = [];
  const recognizedIds = new Set();
  const ambiguous = [];
  const unknown = [];
  const groupCounts = {};
  const groupedByFunction = {};
  const evidenceCounts = {};
  const exclusionMatches = [];
  const normalizedExclusions = (Array.isArray(userExclusions) ? userExclusions : [])
    .map((s) => ({ raw: String(s || '').trim(), norm: normalizeToken(s) }))
    .filter((x) => x.norm);

  for (const token of tokens) {
    const res = matchIngredientToken(token);
    if (!res) continue;

    // Check explicit user exclusions against raw/normalized token text even if unknown in KB.
    for (const excl of normalizedExclusions) {
      if (excl.norm === 'zinc' && res.normalized.includes('zinc oxide')) continue;
      if (
        containsWholeTerm(res.normalized, excl.norm) ||
        (res.status === 'recognized' &&
          (res.ingredient.aliases || []).some((a) => containsWholeTerm(normalizeToken(a), excl.norm)))
      ) {
        if (!exclusionMatches.some((m) => m.excluded === excl.raw && m.matched === res.rawInput)) {
          exclusionMatches.push({ excluded: excl.raw, matched: res.rawInput });
        }
      }
    }

    if (res.status === 'recognized') {
      const ing = res.ingredient;
      if (!recognizedIds.has(ing.id)) {
        recognizedIds.add(ing.id);
        const evMeta = getEvidenceMeta(ing.evidenceLevel);
        groupCounts[ing.category] = (groupCounts[ing.category] || 0) + 1;
        evidenceCounts[ing.evidenceLevel] = (evidenceCounts[ing.evidenceLevel] || 0) + 1;
        for (const fn of ing.cosmeticFunctions || [ing.category]) {
          if (!groupedByFunction[fn]) groupedByFunction[fn] = [];
          groupedByFunction[fn].push({ id: ing.id, name: ing.name });
        }
        recognized.push({
          id: ing.id,
          slug: ing.id,
          name: ing.name,
          inciName: ing.inciName || ing.name,
          matchedInput: res.rawInput,
          category: ing.category,
          domain: ing.domain,
          ingredientType: ing.ingredientType || 'other',
          cosmeticFunctions: ing.cosmeticFunctions || [ing.category],
          simpleExplanation: ing.simpleExplanation || ing.generalFunction,
          generalFunction: ing.generalFunction,
          skincareRelevance: ing.skincareRelevance,
          haircareRelevance: ing.haircareRelevance,
          scalpRelevance: ing.scalpRelevance || null,
          suitabilityConsiderations: ing.suitabilityConsiderations,
          irritationConsiderations: ing.irritationConsiderations,
          usageGuidance: ing.usageGuidance,
          precautions: ing.precautions,
          limitations: ing.limitations || [],
          evidenceLevel: ing.evidenceLevel,
          evidenceLabel: evMeta.label,
          sourceReference: ing.sourceReference,
          lastReviewedAt: ing.lastReviewedAt,
          isExfoliatingOrStrongActive: ing.isExfoliatingOrStrongActive,
          requiresCautionForSensitive: ing.requiresCautionForSensitive,
        });
      }
    } else if (res.status === 'ambiguous') {
      ambiguous.push({
        rawInput: res.rawInput,
        reason: res.reason,
      });
    } else {
      unknown.push({
        rawInput: res.rawInput,
        reason: res.reason,
      });
    }
  }

  const cautionHighlights = [];
  if (recognized.some((i) => i.id === 'fragrance-parfum')) {
    cautionHighlights.push('Contains fragrance-related listing(s); check sensitivity if avoiding scented formulas.');
  }
  const strongActives = recognized.filter((i) => i.isExfoliatingOrStrongActive);
  if (strongActives.length >= 2) {
    cautionHighlights.push(
      `Lists multiple stronger cosmetic actives (${strongActives.map((i) => i.name).join(', ')}). Overall irritation potential depends on formulation, concentration, and usage frequency.`
    );
  }
  if (recognized.some((i) => i.requiresCautionForSensitive)) {
    cautionHighlights.push(
      'Contains one or more ingredients commonly needing patch testing or gradual introduction on sensitive skin/scalps.'
    );
  }

  const notices = [
    'Presence of an ingredient does not establish finished-product performance, suitability, or safety.',
    'Ingredient concentration cannot be inferred reliably from position or wording alone.',
    'No numeric safety score is calculated because no validated universal scoring methodology exists.',
  ];
  if (unknown.length > 0 || ambiguous.length > 0) {
    notices.push(
      `Analysis is incomplete: ${unknown.length} unrecognized and ${ambiguous.length} ambiguous item(s) could not be verified.`
    );
  }

  return {
    valid: true,
    domain,
    summary: {
      totalItemsParsed: tokens.length,
      recognizedCount: recognized.length,
      ambiguousCount: ambiguous.length,
      unknownCount: unknown.length,
      listComplete: unknown.length === 0 && ambiguous.length === 0,
      groupCounts,
      groupedByFunction,
      evidenceCounts,
      safetyScore: null,
    },
    recognized,
    ingredientLinks: recognized.map((r) => ({ id: r.id, slug: r.id, name: r.name, category: r.category, evidenceLabel: r.evidenceLabel })),
    ambiguous,
    unknown,
    cautionHighlights,
    exclusionMatches,
    notices,
  };
}

module.exports = {
  MAX_RAW_LENGTH,
  MAX_TOKENS,
  normalizeToken,
  matchIngredientToken,
  splitIngredientList,
  analyzeIngredientList,
};
