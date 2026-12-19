const { REVIEW_DATE, getIngredientRecordById } = require('./ingredientKnowledgeBase');
const { matchIngredientToken } = require('./ingredientAnalyzerService');

const COMPATIBILITY_LEVELS = {
  GENERALLY_COMPATIBLE: 'Generally compatible',
  USE_WITH_CARE: 'Use with care',
  POTENTIAL_IRRITATION: 'Potential irritation concern',
  INSUFFICIENT_INFO: 'Insufficient information',
};

/**
 * Maintainable, data-driven compatibility rule definitions.
 * Adding or updating rules requires editing only this list—no UI rewrites needed.
 */
const COMPATIBILITY_RULES = [
  // Generally compatible pairings
  {
    id: 'niacinamide-hyaluronic',
    pair: ['niacinamide', 'hyaluronic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'A humectant and barrier-supporting Vitamin B3 are widely formulated and layered together across gentle routines.',
    precautions: ['Patch test complete finished products if your skin is reactive.'],
    usageGuidance: 'Apply humectant serum onto slightly damp skin, followed by niacinamide (or a combined formula) and moisturizer.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'ceramides-hyaluronic',
    pair: ['ceramides', 'hyaluronic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Humectants attract surface water while ceramides support lipid barrier comfort—a common complementary pair.',
    precautions: [],
    usageGuidance: 'Layer hyaluronic acid before a ceramide moisturizer to help reduce moisture loss.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'niacinamide-ceramides',
    pair: ['niacinamide', 'ceramides'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Both support moisture-barrier comfort and are frequently paired in daily moisturizers and serums.',
    precautions: ['Watch for brief tingling only with very high niacinamide strengths on sensitive skin.'],
    usageGuidance: 'Safe for AM and/or PM routines per product label instructions.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'niacinamide-salicylic',
    pair: ['niacinamide', 'salicylic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Commonly paired in blemish- and pore-focused routines; niacinamide offers comforting balance alongside gentle BHA care.',
    precautions: ['Monitor for dryness if using salicylic acid frequently.'],
    usageGuidance: 'Apply per product labels; wear daily broad-spectrum sunscreen when using exfoliating acids.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'vitamin-c-tocopherol',
    pair: ['vitamin-c', 'tocopherol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Water-soluble Vitamin C and fat-soluble Vitamin E are classic complementary antioxidants in cosmetic serums.',
    precautions: ['Low-pH pure L-ascorbic acid blends may still sting sensitive skin.'],
    usageGuidance: 'Often applied in the AM before moisturizer and broad-spectrum sunscreen.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'vitamin-c-ferulic',
    pair: ['vitamin-c', 'ferulic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Ferulic acid is commonly used to support antioxidant stability alongside Vitamin C.',
    precautions: ['Store tightly capped away from direct light and heat.'],
    usageGuidance: 'Apply in the AM before moisturizer and sunscreen.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'glycerin-panthenol',
    pair: ['glycerin', 'panthenol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Two gentle humectants widely used together in both hydrating skincare and conditioning haircare.',
    precautions: [],
    usageGuidance: 'Suited for regular AM/PM skincare or rinse-out/leave-in hair formulas.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'dimethicone-btms',
    pair: ['dimethicone', 'behentrimonium-chloride'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Standard hair-conditioning pairing providing slip, static control, and smoother detangling.',
    precautions: ['Notice whether heavy layering builds up on fine or low-porosity hair over time.'],
    usageGuidance: 'Focus rinse-out conditioners mainly along mid-lengths and ends.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'ceramides-retinol',
    pair: ['ceramides', 'retinol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Barrier-supporting moisturizers with ceramides are commonly paired alongside retinol to improve skin comfort.',
    precautions: ['Introduce retinol slowly and wear daily morning sunscreen.'],
    usageGuidance: 'Apply ceramide moisturizer after retinol in the PM (or buffer before if skin is dry).',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'hyaluronic-retinol',
    pair: ['hyaluronic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Hydrating humectants help support comfort when introducing retinoids.',
    precautions: ['Avoid applying potent retinol directly onto wet skin if you experience extra stinging.'],
    usageGuidance: 'Let skin dry briefly if sensitive before applying retinol, then follow with moisturizer.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },

  // Use with care (order / frequency / sensitivity context matters)
  {
    id: 'vitamin-c-salicylic',
    pair: ['vitamin-c', 'salicylic-acid'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Both can operate at lower pH values; layering two separate active products in the same step may tingle or dry sensitive skin.',
    precautions: ['Depends heavily on concentration, derivative type (e.g. gentler Vitamin C derivatives), and personal tolerance.'],
    usageGuidance: 'Many users prefer Vitamin C in the AM and Salicylic Acid in the PM or on alternate days, paired with daily SPF.',
    sourceReference: 'RadiantSkincare ingredient intelligence & cosmetic practice (RS-062)',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'vitamin-c-niacinamide',
    pair: ['vitamin-c', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Generally usable together in modern stabilized formulas, though sensitive skin may occasionally notice temporary flushing with low-pH L-ascorbic acid layered immediately with high-strength niacinamide.',
    precautions: ['Not inherently harmful—individual comfort varies by pH and formulation.'],
    usageGuidance: 'Allow each layer to absorb briefly, or split between AM and PM if flushing occurs.',
    sourceReference: 'Cosmetic formulation stability guidance',
    evidenceLevel: 'limited_or_uncertain',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'retinol-niacinamide',
    pair: ['retinol', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Often tolerated well together, though starting both as new high-strength actives simultaneously makes irritation harder to attribute.',
    precautions: ['Introduce one new active at a time so you can monitor tolerance.'],
    usageGuidance: 'Apply niacinamide before retinol or use a combined product as directed, with daily AM sunscreen.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'azelaic-salicylic',
    pair: ['azelaic-acid', 'salicylic-acid'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Using two separate acid products together may increase dryness or tingling on dry or sensitive skin.',
    precautions: ['Monitor for peeling or tightness and scale back frequency if needed.'],
    usageGuidance: 'Often better introduced separately or alternated until skin comfort is established.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'glycolic-niacinamide',
    pair: ['glycolic-acid', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Many people tolerate niacinamide after glycolic acid, though sensitive skin can feel stinging when combining low-pH AHAs with stronger actives.',
    precautions: ['Always pair AHAs with daily broad-spectrum sunscreen.'],
    usageGuidance: 'Space active layers or alternate nights if stinging appears.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'sls-hydrolyzed-protein',
    pair: ['sodium-lauryl-sulfate', 'hydrolyzed-protein'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Strong cleansing surfactants may leave porous or brittle strands feeling dry; pairing protein masks with gentle conditioning balances feel.',
    precautions: ['Follow clarifying washes with a moisturizing conditioner.'],
    usageGuidance: 'Keep SLS/clarifying washes occasional if hair feels dry or rough.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },

  // Potential irritation concern (stacking strong actives)
  {
    id: 'salicylic-retinol',
    pair: ['salicylic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Stacking BHA exfoliation with retinol in the same evening increases the likelihood of dryness, flaking, and barrier irritation.',
    precautions: ['Formulation strength and skin experience matter—some adapted users alternate carefully without issue.'],
    usageGuidance: 'Consider alternating evenings (e.g., BHA one night, retinol another) and prioritize moisturizer + daily AM sunscreen.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'glycolic-retinol',
    pair: ['glycolic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Combining a small-molecule AHA with retinol in one routine step raises irritation and over-exfoliation risk.',
    precautions: ['Avoid layering both simultaneously if your skin is dry, sensitive, or new to actives.'],
    usageGuidance: 'Alternate nights and pair with gentle moisturizing and daily AM broad-spectrum sunscreen.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'lactic-retinol',
    pair: ['lactic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Even gentler AHAs like lactic acid can add irritation when stacked with retinol in the same evening.',
    precautions: ['Monitor for redness, tightness, or peeling.'],
    usageGuidance: 'Use on separate evenings rather than layering in the same step.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'salicylic-glycolic',
    pair: ['salicylic-acid', 'glycolic-acid'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Layering separate BHA and AHA exfoliants in the same routine may over-exfoliate unless professionally formulated together as a single product.',
    precautions: ['Single pre-formulated AHA/BHA blends are tested as a whole; stacking separate bottles carries higher irritation risk.'],
    usageGuidance: 'If using separate products, alternate nights and always apply AM sunscreen.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'vitamin-c-benzoyl-peroxide',
    pair: ['vitamin-c', 'benzoyl-peroxide'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Benzoyl peroxide is an oxidizing agent that may reduce stability of pure Vitamin C and increase dryness/irritation when layered together.',
    precautions: ['Benzoyl peroxide can also bleach colored fabrics.'],
    usageGuidance: 'Typically separated into Vitamin C in the AM and Benzoyl Peroxide in the PM.',
    sourceReference: 'General cosmetic stability & irritation guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'benzoyl-peroxide-retinol',
    pair: ['benzoyl-peroxide', 'retinol'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Both are strong cosmetic actives that can cause compounding dryness, peeling, or irritation when used together in the same step.',
    precautions: ['Some specific stabilized prescription combos exist under medical supervision, which is outside this cosmetic platform.'],
    usageGuidance: 'Keep separate (e.g., alternating evenings) unless directed otherwise by a qualified dermatologist.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
];

function findRuleForPair(idA, idB) {
  return (
    COMPATIBILITY_RULES.find(
      (rule) =>
        (rule.pair[0] === idA && rule.pair[1] === idB) ||
        (rule.pair[0] === idB && rule.pair[1] === idA)
    ) || null
  );
}

/**
 * Evaluates all pairwise combinations among 2–12 supplied ingredients.
 * Never presents results as medical safety assessments.
 */
function checkIngredientsCompatibility(rawIngredients = [], { userExclusions = [], isSensitive = false } = {}) {
  const inputList = Array.isArray(rawIngredients)
    ? rawIngredients
    : typeof rawIngredients === 'string'
      ? rawIngredients.split(/[,\n;]+/)
      : [];

  const cleaned = [...new Set(inputList.map((s) => String(s || '').trim()).filter(Boolean))].slice(0, 12);
  if (cleaned.length < 2) {
    return {
      valid: false,
      error: 'Provide at least 2 ingredient names to check compatibility (up to 12).',
    };
  }

  const resolved = cleaned.map((raw) => matchIngredientToken(raw));
  const recognized = [];
  const unresolved = [];
  const seenIds = new Set();

  for (const item of resolved) {
    if (!item) continue;
    if (item.status === 'recognized') {
      if (!seenIds.has(item.ingredient.id)) {
        seenIds.add(item.ingredient.id);
        recognized.push(item.ingredient);
      }
    } else {
      unresolved.push({ rawInput: item.rawInput, status: item.status, reason: item.reason });
    }
  }

  const exclusionsNorm = (Array.isArray(userExclusions) ? userExclusions : [])
    .map((s) => String(s || '').trim().toLowerCase())
    .filter(Boolean);
  const sensitivityAlerts = [];
  for (const ing of recognized) {
    for (const ex of exclusionsNorm) {
      if (
        ing.name.toLowerCase().includes(ex) ||
        (ing.aliases || []).some((a) => a.toLowerCase().includes(ex))
      ) {
        sensitivityAlerts.push(`Matches your recorded exclusion/sensitivity: "${ex}" (${ing.name}).`);
      }
    }
  }

  const pairResults = [];
  for (let i = 0; i < recognized.length; i += 1) {
    for (let j = i + 1; j < recognized.length; j += 1) {
      const a = recognized[i];
      const b = recognized[j];
      const rule = findRuleForPair(a.id, b.id);

      if (rule) {
        let classification = rule.classification;
        const precautions = [...rule.precautions];
        if (
          isSensitive &&
          classification === COMPATIBILITY_LEVELS.USE_WITH_CARE &&
          (a.requiresCautionForSensitive || b.requiresCautionForSensitive)
        ) {
          precautions.unshift('Because sensitivity was noted, introduce these gradually and consider alternating days.');
        }
        pairResults.push({
          ingredients: [a.name, b.name],
          ingredientIds: [a.id, b.id],
          ruleId: rule.id,
          classification,
          explanation: rule.explanation,
          precautions,
          usageGuidance: rule.usageGuidance,
          sourceReference: rule.sourceReference,
          evidenceLevel: rule.evidenceLevel,
          lastReviewedAt: rule.lastReviewedAt,
        });
      } else if (a.isExfoliatingOrStrongActive && b.isExfoliatingOrStrongActive) {
        pairResults.push({
          ingredients: [a.name, b.name],
          ingredientIds: [a.id, b.id],
          ruleId: null,
          classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
          explanation:
            'No specific pairwise rule is recorded, but both are stronger cosmetic actives. Irritation potential depends on concentration, formulation pH, and how often they are used.',
          precautions: ['Introduce separately and avoid stacking both immediately if sensitive or new to actives.'],
          usageGuidance: 'Consider using on alternate evenings or separate AM/PM routines if unsure.',
          sourceReference: 'General cosmetic active-layering caution',
          evidenceLevel: 'common_practice',
          lastReviewedAt: REVIEW_DATE,
        });
      } else {
        pairResults.push({
          ingredients: [a.name, b.name],
          ingredientIds: [a.id, b.id],
          ruleId: null,
          classification: COMPATIBILITY_LEVELS.INSUFFICIENT_INFO,
          explanation:
            'No specific compatibility rule is recorded for this exact pair. Many gentle cosmetic ingredients are formulated together safely, though finished-product formulation matters.',
          precautions: ['Follow finished product label directions and patch test when combining new products.'],
          usageGuidance: 'Insufficient curated pairing evidence to make a definitive statement.',
          sourceReference: 'Curated rule set coverage boundary',
          evidenceLevel: 'limited_or_uncertain',
          lastReviewedAt: REVIEW_DATE,
        });
      }
    }
  }

  let overallSummary = COMPATIBILITY_LEVELS.INSUFFICIENT_INFO;
  if (pairResults.some((p) => p.classification === COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION)) {
    overallSummary = COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION;
  } else if (pairResults.some((p) => p.classification === COMPATIBILITY_LEVELS.USE_WITH_CARE)) {
    overallSummary = COMPATIBILITY_LEVELS.USE_WITH_CARE;
  } else if (
    pairResults.length > 0 &&
    pairResults.every((p) => p.classification === COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE) &&
    unresolved.length === 0
  ) {
    overallSummary = COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE;
  }

  return {
    valid: true,
    overallSummary,
    ingredientsEvaluated: recognized.map((ing) => ({
      id: ing.id,
      name: ing.name,
      category: ing.category,
    })),
    unresolvedIngredients: unresolved,
    sensitivityAlerts: [...new Set(sensitivityAlerts)],
    pairResults,
    notices: [
      'Compatibility guidance is educational cosmetic information—not a medical safety assessment.',
      'Real-world tolerance depends on concentration, finished formulation pH, usage frequency, skin/scalp sensitivity, and individual context.',
    ],
    disclaimer:
      'For persistent irritation, allergic reactions, or prescription product combinations, consult a qualified dermatologist or healthcare professional.',
  };
}

function getCompatibilityRulesCatalog() {
  return COMPATIBILITY_RULES.map((rule) => ({
    ...rule,
    ingredientNames: rule.pair.map((id) => getIngredientRecordById(id)?.name || id),
  }));
}

module.exports = {
  COMPATIBILITY_LEVELS,
  COMPATIBILITY_RULES,
  checkIngredientsCompatibility,
  getCompatibilityRulesCatalog,
};
