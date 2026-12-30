const { getEvidenceMeta } = require('./ingredientKnowledgeBase');
const { matchIngredientToken } = require('./ingredientAnalyzerService');

/**
 * Compares 2–4 ingredients transparently without artificial numeric scores
 * or declaring a universal "winner".
 */
function compareIngredients(ingredients = [], catalog = []) {
  if (!Array.isArray(ingredients) || ingredients.length < 2 || ingredients.length > 4) {
    return { valid: false, error: 'Select between 2 and 4 ingredients to compare.' };
  }

  const rows = ingredients.map((ing) => {
    const ev = getEvidenceMeta(ing.evidenceLevel);
    const matchingProducts = [];
    for (const p of Array.isArray(catalog) ? catalog : []) {
      const keyList = Array.isArray(p.keyIngredients) ? p.keyIngredients : [];
      const hit = keyList.some((tok) => {
        const m = matchIngredientToken(tok);
        return m?.status === 'recognized' && m.ingredient.id === ing.id;
      });
      if (hit) {
        matchingProducts.push({
          productId: p.productId,
          productName: p.productName || p.name,
          category: p.category,
          domain: p.domain,
        });
      }
      if (matchingProducts.length >= 4) break;
    }

    return {
      id: ing.id,
      name: ing.name,
      inciName: ing.inciName || ing.name,
      category: ing.category,
      subcategory: ing.subcategory || ing.category,
      domain: ing.domain,
      ingredientType: ing.ingredientType || 'other',
      cosmeticFunctions: Array.isArray(ing.cosmeticFunctions) ? ing.cosmeticFunctions : [],
      simpleExplanation: ing.simpleExplanation || ing.generalFunction || '',
      skincareRelevance: ing.skincareRelevance || null,
      haircareRelevance: ing.haircareRelevance || null,
      scalpRelevance: ing.scalpRelevance || null,
      commonUses: Array.isArray(ing.commonUses) ? ing.commonUses : [],
      formulationContext: ing.formulationContext || '',
      evidenceLevel: ing.evidenceLevel,
      evidenceLabel: ev.label,
      precautions: Array.isArray(ing.precautions)
        ? ing.precautions
        : ing.precautions
          ? [String(ing.precautions)]
          : [],
      limitations: Array.isArray(ing.limitations) ? ing.limitations : [],
      requiresCautionForSensitive: Boolean(ing.requiresCautionForSensitive),
      lastReviewedAt: ing.lastReviewedAt || null,
      sampleProducts: matchingProducts,
    };
  });

  // Identify shared functions & categories
  const fnSets = rows.map((r) => new Set(r.cosmeticFunctions.map((f) => f.toLowerCase())));
  const sharedFunctions = rows[0].cosmeticFunctions.filter((fn) =>
    fnSets.every((s) => s.has(fn.toLowerCase()))
  );

  const uniqueCategories = [...new Set(rows.map((r) => r.category))];
  const uniqueDomains = [...new Set(rows.map((r) => r.domain))];
  const substitutabilityNote =
    uniqueCategories.length === 1 && sharedFunctions.length > 0
      ? `These ingredients share the same broad group (${uniqueCategories[0]}) and function(s) (${sharedFunctions.join(', ')}), yet finished-product formulation, pH, concentration, and individual tolerance still determine whether one fits better than another.`
      : 'These ingredients belong to different cosmetic groups or serve distinct primary roles—they should NOT be treated as direct one-for-one substitutes.';

  const differences = [];
  if (uniqueCategories.length > 1) {
    differences.push(`Different categories: ${uniqueCategories.join(' vs ')}.`);
  }
  if (uniqueDomains.length > 1) {
    differences.push(`Different domain scopes: ${rows.map((r) => `${r.name} (${r.domain})`).join(' · ')}.`);
  }
  const evLabels = [...new Set(rows.map((r) => r.evidenceLabel))];
  if (evLabels.length > 1) {
    differences.push(`Different evidence classifications: ${evLabels.join(' vs ')}.`);
  }
  const cautionDiff = rows.some((r) => r.requiresCautionForSensitive) && rows.some((r) => !r.requiresCautionForSensitive);
  if (cautionDiff) {
    differences.push('Some compared ingredients carry higher sensitivity/patch-test cautions than others.');
  }

  return {
    valid: true,
    overallWinner: null,
    items: rows,
    sharedFunctions,
    similarities:
      sharedFunctions.length > 0
        ? [`Shared cosmetic function(s): ${sharedFunctions.join(', ')}.`]
        : ['No identical primary cosmetic function listed across all selected items.'],
    differences,
    substitutabilityNote,
    notices: [
      'No universal winner or numeric performance score is assigned—suitability depends on your skin/hair needs, formulation, concentration, and tolerance.',
    ],
  };
}

module.exports = { compareIngredients };
