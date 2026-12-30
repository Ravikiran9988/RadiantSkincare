const {
  evaluateProduct: evaluateSkincareProduct,
  buildRecommendationContext,
} = require('../recommendations/recommendationEngine');
const { getIngredientContextForProduct } = require('../recommendations/ingredientKnowledge');
const { checkIngredientsCompatibility } = require('./compatibilityRulesEngine');

const PRODUCT_SUITABILITY_LABELS = {
  GOOD_MATCH: 'Good match',
  POSSIBLE_MATCH: 'Possible match',
  USE_WITH_CARE: 'Use with care',
  NOT_RECOMMENDED: 'Not recommended based on a known exclusion',
  INSUFFICIENT_INFO: 'Insufficient information',
};

function mergeExclusions(...lists) {
  const out = [];
  for (const list of lists) {
    for (const item of Array.isArray(list) ? list : []) {
      const clean = String(item || '').trim();
      if (clean && !out.some((x) => x.toLowerCase() === clean.toLowerCase())) {
        out.push(clean);
      }
    }
  }
  return out;
}

/**
 * Evaluates a unified skincare or haircare catalog entry against the user's
 * available profiles/plans/exclusions without duplicating Task 03A or 04A logic.
 */
function evaluateProductCompatibility(product, contextSources = {}) {
  const {
    userPreferences = null,
    skinProfile = null,
    hairProfile = null,
    skincarePlan = null,
    haircarePlan = null,
    explicitExclusions = [],
  } = contextSources;

  if (!product) return null;

  if (product.domain === 'haircare') {
    const hairType = hairProfile?.hairType?.value || 'Unknown';
    const porosity = hairProfile?.porosity?.value || 'Unknown';
    const scalpType = hairProfile?.scalpType?.value || 'Unknown';
    const concerns = Array.isArray(hairProfile?.concerns)
      ? hairProfile.concerns.map((c) => (typeof c === 'string' ? c : c.value))
      : [];
    const exclusions = mergeExclusions(
      hairProfile?.preferences?.knownSensitivities,
      haircarePlan?.preferences?.knownSensitivities,
      explicitExclusions
    );
    const wantsFragranceFree =
      hairProfile?.preferences?.fragrancePreference === 'fragrance_free' ||
      haircarePlan?.preferences?.fragrancePreference === 'fragrance_free';

    const ings = [...new Set([...(product.fullIngredientList || []), ...(product.keyIngredients || [])])];
    const reasons = [];
    const cautions = [];
    const missing = [...(product.unavailableFields || [])];

    // Hard exclusion check first.
    for (const ex of exclusions) {
      const hit = ings.find((ing) => String(ing).toLowerCase().includes(ex.toLowerCase()));
      if (hit) {
        return {
          suitability: PRODUCT_SUITABILITY_LABELS.NOT_RECOMMENDED,
          domain: 'haircare',
          reasons: [`Conflicts with recorded hair sensitivity/exclusion "${ex}" (${hit}).`],
          cautions: ['Do not override your recorded exclusion without checking with a professional.'],
          missingInformation: missing,
          profileInputsUsed: [`Hair exclusions: ${exclusions.join(', ')}`],
        };
      }
    }

    if (hairType === 'Unknown' && porosity === 'Unknown' && scalpType === 'Unknown' && concerns.length === 0) {
      return {
        suitability: PRODUCT_SUITABILITY_LABELS.INSUFFICIENT_INFO,
        domain: 'haircare',
        reasons: ['Complete your Hair Profile or Guided Assessment for personalized compatibility.'],
        cautions: ['Check retail packaging and patch test new products.'],
        missingInformation: missing,
        profileInputsUsed: [],
      };
    }

    if (wantsFragranceFree && product.claims?.fragranceFree?.value !== true && product.fragranceFree !== true) {
      return {
        suitability: PRODUCT_SUITABILITY_LABELS.INSUFFICIENT_INFO,
        domain: 'haircare',
        reasons: ['Fragrance-free preference cannot be confirmed from available product data.'],
        cautions: ['Inspect the full INCI list on the retail bottle for parfum/fragrance.'],
        missingInformation: missing,
        profileInputsUsed: ['Preference: Fragrance-free'],
      };
    }

    if (Array.isArray(product.hairTypes) && product.hairTypes.length > 0 && hairType !== 'Unknown') {
      if (!product.hairTypes.includes(hairType)) {
        return {
          suitability: PRODUCT_SUITABILITY_LABELS.NOT_RECOMMENDED,
          domain: 'haircare',
          reasons: [`Product does not list ${hairType} hair as supported.`],
          cautions,
          missingInformation: missing,
          profileInputsUsed: [`Hair type: ${hairType}`],
        };
      }
      reasons.push(`Lists ${hairType} hair among supported hair types.`);
    }

    if (ings.length === 0) {
      return {
        suitability: PRODUCT_SUITABILITY_LABELS.INSUFFICIENT_INFO,
        domain: 'haircare',
        reasons: ['Product entry lacks verified ingredient details.'],
        cautions,
        missingInformation: missing,
        profileInputsUsed: [],
      };
    }

    const matchedConcerns = concerns.filter((c) => Array.isArray(product.concerns) && product.concerns.includes(c));
    if (matchedConcerns.length > 0) {
      reasons.push(`Addresses hair concern(s): ${matchedConcerns.join(', ')}.`);
    }

    const porosityMatched =
      porosity !== 'Unknown' &&
      Array.isArray(product.porosities) &&
      product.porosities.length > 0 &&
      product.porosities.includes(porosity);
    if (porosityMatched) {
      reasons.push(`Formulated cleanly for ${porosity} porosity characteristics.`);
    }

    const scalpMatched =
      scalpType !== 'Unknown' &&
      Array.isArray(product.scalpTypes) &&
      product.scalpTypes.length > 0 &&
      product.scalpTypes.includes(scalpType);
    if (scalpMatched) {
      reasons.push(`Aligns with your ${scalpType.toLowerCase()} scalp comfort profile.`);
    }

    const heavyForLowPorosity =
      porosity === 'Low' &&
      Array.isArray(product.porosities) &&
      product.porosities.length > 0 &&
      !product.porosities.includes('Low') &&
      /butter|castor|heavy|dense|rich/i.test(`${product.productName} ${ings.join(' ')}`);

    if (heavyForLowPorosity) {
      return {
        suitability: PRODUCT_SUITABILITY_LABELS.USE_WITH_CARE,
        domain: 'haircare',
        reasons: [...reasons, 'Heavy sealing lipids may feel weighing or coated on Low porosity hair.'],
        cautions: ['Use very sparingly on the lowest ends or pair with warm shower steam.'],
        missingInformation: missing,
        profileInputsUsed: [`Porosity: ${porosity}`],
      };
    }

    const isSensitiveScalp = scalpType === 'Sensitive';
    const hasScalpCautionActives = ings.some((i) =>
      /parfum|fragrance|sodium lauryl sulfate|salicylic|lactic|glycolic|urea|tea tree/i.test(i)
    );
    if (isSensitiveScalp && hasScalpCautionActives) {
      return {
        suitability: PRODUCT_SUITABILITY_LABELS.USE_WITH_CARE,
        domain: 'haircare',
        reasons: [...reasons, 'Contains active exfoliants or cleansing agents that require extra care on a sensitive scalp.'],
        cautions: ['Patch test behind the ear for 24–48 hours before widespread scalp use.'],
        missingInformation: missing,
        profileInputsUsed: [`Scalp type: ${scalpType}`],
      };
    }

    if (scalpType === 'Oily' && Array.isArray(product.scalpTypes) && product.scalpTypes.length > 0 && !scalpMatched && (product.category === 'Shampoo' || product.category === 'Cosmetic scalp-care products')) {
      return {
        suitability: PRODUCT_SUITABILITY_LABELS.USE_WITH_CARE,
        domain: 'haircare',
        reasons: [...reasons, `Rich or mild moisture focus may feel heavy at oily roots (targets ${product.scalpTypes.join('/')} scalps).`],
        cautions: ['Keep conditioning agents away from the crown or clarify periodically if roots feel coated.'],
        missingInformation: missing,
        profileInputsUsed: [`Scalp type: ${scalpType}`],
      };
    }

    return {
      suitability:
        reasons.length >= 2 || (reasons.length === 1 && concerns.length === 0)
          ? PRODUCT_SUITABILITY_LABELS.GOOD_MATCH
          : PRODUCT_SUITABILITY_LABELS.POSSIBLE_MATCH,
      domain: 'haircare',
      reasons: reasons.length > 0 ? reasons : ['Partial profile overlap only.'],
      cautions,
      missingInformation: missing,
      profileInputsUsed: [
        hairType !== 'Unknown' ? `Hair type: ${hairType}` : null,
        porosity !== 'Unknown' ? `Porosity: ${porosity}` : null,
        scalpType !== 'Unknown' ? `Scalp: ${scalpType}` : null,
      ].filter(Boolean),
    };
  }

  // Skincare path: strictly reuse Task 03A recommendation engine evaluation.
  const combinedExclusions = mergeExclusions(
    skincarePlan?.preferences?.exclusions,
    explicitExclusions
  );

  const context = buildRecommendationContext({
    userPreferences,
    skinProfile,
    overrides: {
      exclusions: combinedExclusions,
      fragrancePreference:
        skincarePlan?.preferences?.fragrancePreference || userPreferences?.fragrancePreference,
    },
  });

  // Adapt unified product shape to Task 03A evaluateProduct input shape.
  const legacyShaped = {
    productId: product.productId,
    productName: product.productName,
    productType: product.legacyProductType || product.category,
    source: product.dataSource,
    isCompleteRoutine: Boolean(product.isCompleteRoutine),
    brand: product.brand,
    price: product.price,
    budgetTier: null,
    externalUrl: product.officialUrl,
    rating: null,
    reviewCount: null,
    availability: null,
    skinTypes: product.skinTypes || [],
    concerns: product.concerns || [],
    keyIngredients: product.keyIngredients || [],
    routineStepLabels: product.routineStepLabels || [],
    ingredientDataQuality: product.ingredientDataQuality || 'missing',
    description: product.description || '',
    whyRecommended: product.whyRecommended || '',
    howToUse: product.usageInstructions || null,
    routine: product.routineTiming || null,
    tips: product.tips || null,
    safetyNotes: product.precautions || null,
    claims: product.claims,
    unavailableFields: product.unavailableFields || [],
  };

  const evalResult = evaluateSkincareProduct(legacyShaped, context);
  const exp = evalResult.explanation || {};

  // Map Task 03A label cleanly to Task 05's 5 suitability tiers.
  let suitability = PRODUCT_SUITABILITY_LABELS.INSUFFICIENT_INFO;
  if (evalResult.suitability === 'Good match') {
    suitability = PRODUCT_SUITABILITY_LABELS.GOOD_MATCH;
  } else if (evalResult.suitability === 'Possible match') {
    const ingCtx = getIngredientContextForProduct(product.keyIngredients || []);
    if (context.isSensitive && ingCtx.hasSensitiveCautionActive) {
      suitability = PRODUCT_SUITABILITY_LABELS.USE_WITH_CARE;
    } else {
      suitability = PRODUCT_SUITABILITY_LABELS.POSSIBLE_MATCH;
    }
  } else if (String(evalResult.suitability || '').startsWith('Not recommended')) {
    suitability = PRODUCT_SUITABILITY_LABELS.NOT_RECOMMENDED;
  }

  // Upgrade caution if internal ingredient combination flags irritation concern.
  const compatNote =
    !product.isCompleteRoutine && Array.isArray(product.keyIngredients) && product.keyIngredients.length >= 2
      ? checkIngredientsCompatibility(product.keyIngredients, {
          userExclusions: combinedExclusions,
          isSensitive: context.isSensitive,
        })
      : null;

  const extraCautions = [];
  if (compatNote?.valid && compatNote.overallSummary === 'Potential irritation concern') {
    if (suitability === PRODUCT_SUITABILITY_LABELS.GOOD_MATCH) {
      suitability = PRODUCT_SUITABILITY_LABELS.USE_WITH_CARE;
    }
    extraCautions.push(
      'Contains multiple stronger active ingredients together—tolerance depends on formulation and usage frequency.'
    );
  }

  return {
    suitability,
    domain: 'skincare',
    reasons: exp.reasons || [],
    cautions: [...new Set([...(exp.precautions || []), ...extraCautions])],
    missingInformation: exp.missingInformation || [],
    exclusionConflicts: exp.exclusionConflicts || [],
    profileInputsUsed: exp.influencedBy || [],
  };
}

module.exports = {
  PRODUCT_SUITABILITY_LABELS,
  evaluateProductCompatibility,
};
