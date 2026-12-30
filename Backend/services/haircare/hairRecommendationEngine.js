const { getHaircareProductsSync } = require('../recommendations/productCatalogService');
const {
  HAIR_TYPE_GUIDE,
  POROSITY_GUIDE,
  SCALP_TYPE_GUIDE,
  HAIR_CONCERN_RULES,
  HAIR_INGREDIENT_GROUPS,
  HAIR_EDUCATION_DISCLAIMER,
} = require('./hairEducationService');

const HAIR_SUITABILITY = {
  GOOD_MATCH: 'Good match',
  POSSIBLE_MATCH: 'Possible match',
  INSUFFICIENT_INFO: 'Insufficient information',
  NOT_RECOMMENDED: 'Not recommended based on known preferences or exclusions',
};

const HAIRCARE_CATEGORIES = [
  {
    key: 'Shampoo',
    purpose: 'Cleanses the scalp and lifts oil, sweat, and product buildup.',
    usageBasics: 'Focus gently on the scalp with lukewarm water and rinse thoroughly per packaging directions.',
  },
  {
    key: 'Conditioner',
    purpose: 'Softens lengths/ends, improves slip for gentle detangling, and helps reduce friction.',
    usageBasics: 'Apply mainly from mid-lengths to ends (avoiding oily roots if hair weighs down easily) and rinse per label.',
  },
  {
    key: 'Leave-in conditioner',
    purpose: 'Provides lightweight ongoing moisture and slip between washes.',
    usageBasics: 'Apply a modest amount to damp lengths/ends after washing, adjusting weight to strand thickness.',
  },
  {
    key: 'Hair mask',
    purpose: 'Offers richer periodic conditioning for dry, rough, or chemically stressed strands.',
    usageBasics: 'Use occasionally in place of or alongside conditioner as instructed on the product label.',
  },
  {
    key: 'Hair oil',
    purpose: 'Coats the strand surface lightly to add shine appearance and reduce friction or moisture evaporation.',
    usageBasics: 'Smooth a small amount onto dry or damp ends; start lightly on fine or low-porosity hair.',
  },
  {
    key: 'Serum',
    purpose: 'Targets surface frizz, smoothness, or shine appearance without heavy cream texture.',
    usageBasics: 'Apply sparingly to lengths and ends per label instructions.',
  },
  {
    key: 'Styling products',
    purpose: 'Helps shape hair, reduce flyaways, or add temporary volume/hold.',
    usageBasics: 'Use sparingly on damp or dry hair per product instructions; rinse periodically to avoid buildup.',
  },
  {
    key: 'Curl-care products',
    purpose: 'Supports natural wave, curl, or coil clumping and moisture comfort.',
    usageBasics: 'Work through damp hair gently before air-drying or diffusing according to label guidance.',
  },
  {
    key: 'Scalp-care cosmetic products',
    purpose: 'Supports cosmetic scalp comfort (such as gentle soothing serums or clarifying pre-wash care).',
    usageBasics: 'Patch test before full scalp use; never expect cosmetic formulas to treat medical scalp conditions.',
  },
];

const CATEGORY_MAP = new Map(HAIRCARE_CATEGORIES.map((c) => [c.key, c]));

const CATEGORY_ALIASES = {
  Serum: 'Hair serum',
  'Hair serum': 'Hair serum',
  'Scalp-care cosmetic products': 'Cosmetic scalp-care products',
  'Cosmetic scalp-care products': 'Cosmetic scalp-care products',
};

function canonicalHairCategory(cat) {
  return CATEGORY_ALIASES[cat] || cat;
}

/**
 * Returns the canonical non-branded haircare formulation references loaded from
 * `Frontend/src/data/haircareCatalog.json`. Never invents retail brands or prices.
 */
function getVerifiedHaircareProducts() {
  return getHaircareProductsSync().map((entry) => ({
    productId: entry.productId,
    productName: entry.productName,
    category: entry.productType,
    canonicalCategory: canonicalHairCategory(entry.productType),
    hairTypes: entry.hairTypes || [],
    porosities: entry.porosities || [],
    scalpTypes: entry.scalpTypes || [],
    concerns: entry.concerns || [],
    keyIngredients: entry.keyIngredients || [],
    fragranceFree: entry.claims?.fragranceFree?.value === true,
    verificationStatus: 'formulation_reference',
    price: null,
    brand: null,
  }));
}

function normalizeTerms(list) {
  const arr = Array.isArray(list) ? list : typeof list === 'string' ? list.split(',') : [];
  return [...new Set(arr.map((s) => String(s || '').trim()).filter(Boolean))];
}

function evaluateCategorySuitability(categoryKey, context) {
  const meta = CATEGORY_MAP.get(categoryKey);
  if (!meta) return null;

  const { hairType, porosity, scalpType, concerns, goals, chemicalHistory, strandThickness, hasCoreInfo } = context;
  const influencedBy = [];
  const concernsAddressed = [];
  const whyParts = [];
  const precautions = ['Always inspect the actual product label (INCI) and patch test new items before full use.'];
  const missingInformation = [
    'No verified haircare product entries exist in the current catalog yet, so this is category-level guidance only.',
    'Brands, prices, retail URLs, and exact ingredient concentrations are unavailable and never invented.',
  ];

  let relevant = false;
  let strongMatch = false;

  const addInfluence = (label) => {
    if (!influencedBy.includes(label)) influencedBy.push(label);
  };
  const addConcern = (c) => {
    if (!concernsAddressed.includes(c)) concernsAddressed.push(c);
  };

  for (const concern of concerns) {
    const rule = HAIR_CONCERN_RULES[concern];
    if (rule && rule.relevantCategories.includes(categoryKey)) {
      addConcern(concern);
      addInfluence(`Hair concern: ${concern}`);
      relevant = true;
      strongMatch = true;
    }
  }

  switch (categoryKey) {
    case 'Shampoo':
      relevant = true;
      strongMatch = hasCoreInfo;
      if (scalpType !== 'Unknown') {
        addInfluence(`Scalp type: ${scalpType}`);
        if (scalpType === 'Oily') {
          whyParts.push('Focuses cleansing on scalp oil and buildup without stripping lengths.');
        } else if (scalpType === 'Dry' || scalpType === 'Sensitive') {
          whyParts.push('Gentle cleansing formulas help keep dry or reactive-feeling scalps comfortable.');
          if (scalpType === 'Sensitive') {
            precautions.unshift('Consider fragrance-free or minimal-ingredient shampoos and check labels carefully.');
          }
        } else {
          whyParts.push(`Matches general ${scalpType.toLowerCase()}-scalp cleansing needs.`);
        }
      } else {
        whyParts.push('Core cleansing step; gentle formulas are a safe starting point while scalp type is unknown.');
      }
      if (porosity === 'Low') {
        addInfluence('Porosity: Low');
        whyParts.push('Occasional gentle clarifying helps prevent buildup on low-porosity hair.');
      }
      break;

    case 'Conditioner':
      relevant = true;
      strongMatch = hasCoreInfo;
      whyParts.push('Supports softness, slip, and easier detangling along mid-lengths and ends.');
      if (hairType !== 'Unknown') {
        addInfluence(`Hair type: ${hairType}`);
        if (hairType === 'Straight' || hairType === 'Wavy') {
          whyParts.push('Lightweight conditioning away from roots avoids weighing hair down.');
        } else {
          whyParts.push('Moisture-rich conditioning helps curled or coiled lengths detangle comfortably.');
        }
      }
      if (porosity === 'Low') {
        addInfluence('Porosity: Low');
        precautions.push('Keep texture lightweight to reduce coated buildup feel.');
      }
      break;

    case 'Leave-in conditioner':
      if (['Curly', 'Coily', 'Wavy'].includes(hairType) || porosity === 'High' || chemicalHistory.length > 0) {
        relevant = true;
        strongMatch = ['Curly', 'Coily'].includes(hairType) || porosity === 'High';
        if (hairType !== 'Unknown') addInfluence(`Hair type: ${hairType}`);
        if (porosity !== 'Unknown') addInfluence(`Porosity: ${porosity}`);
        whyParts.push('Helps maintain moisture comfort and gentle detangling slip after washing.');
      }
      if (strandThickness === 'Fine') {
        addInfluence('Strand thickness: Fine');
        precautions.push('Fine strands often do best with lighter spray or lotion leave-ins rather than thick creams.');
      }
      break;

    case 'Hair mask':
      if (
        ['Curly', 'Coily'].includes(hairType) ||
        porosity === 'High' ||
        chemicalHistory.some((c) => c !== 'None' && c !== 'Not sure') ||
        goals.includes('Strength & breakage care')
      ) {
        relevant = true;
        strongMatch = porosity === 'High' || chemicalHistory.some((c) => ['Bleached/Lightened', 'Color-treated'].includes(c));
        if (porosity !== 'Unknown') addInfluence(`Porosity: ${porosity}`);
        if (chemicalHistory.length > 0) addInfluence(`Chemical history: ${chemicalHistory.join(', ')}`);
        whyParts.push('Occasional richer conditioning supports softness on dry, high-porosity, or processed hair.');
      }
      if (porosity === 'Low') {
        precautions.push('Heavy masks used too often may build up on low-porosity hair.');
      }
      break;

    case 'Hair oil':
      if (['Curly', 'Coily'].includes(hairType) || porosity === 'High' || concerns.includes('Split ends')) {
        relevant = true;
        if (hairType !== 'Unknown') addInfluence(`Hair type: ${hairType}`);
        if (porosity !== 'Unknown') addInfluence(`Porosity: ${porosity}`);
        whyParts.push('A light coating on the ends can help add shine appearance and reduce friction.');
      }
      if (porosity === 'Low' || strandThickness === 'Fine') {
        addInfluence(porosity === 'Low' ? 'Porosity: Low' : 'Strand thickness: Fine');
        precautions.push('Oils can feel heavy or greasy on fine or low-porosity hair—start with minimal amounts away from the scalp.');
      }
      break;

    case 'Serum':
      if (concerns.some((c) => ['Frizz', 'Lack of shine', 'Split ends', 'Rough texture'].includes(c))) {
        relevant = true;
        whyParts.push('Lightweight smoothing serums help manage flyaways and surface gloss appearance.');
      }
      break;

    case 'Styling products':
      if (goals.includes('Volume & bounce') || goals.includes('Frizz control') || concerns.includes('Lack of volume') || concerns.includes('Hair manageability')) {
        relevant = true;
        whyParts.push('Tailored styling weight helps support shape, lift, or frizz management.');
      }
      if (porosity === 'Low') {
        precautions.push('Frequent heavy styling layers may lead to buildup; rinse/clarify gently as needed.');
      }
      break;

    case 'Curl-care products':
      if (['Wavy', 'Curly', 'Coily'].includes(hairType) || goals.includes('Curl/wave definition') || concerns.includes('Curl definition')) {
        relevant = true;
        strongMatch = ['Curly', 'Coily'].includes(hairType) || concerns.includes('Curl definition');
        if (hairType !== 'Unknown') addInfluence(`Hair type: ${hairType}`);
        whyParts.push(
          hairType === 'Wavy'
            ? 'Lightweight wave-supporting styling can help keep loose waves defined without heaviness.'
            : 'Supports curl/coil definition and reduces friction during drying.'
        );
      } else if (hairType === 'Straight') {
        return {
          category: categoryKey,
          type: 'category_guidance',
          suitability: HAIR_SUITABILITY.NOT_RECOMMENDED,
          purpose: meta.purpose,
          usageBasics: meta.usageBasics,
          influencedBy: ['Hair type: Straight'],
          concernsAddressed: [],
          whyRelevant: 'Curl-care products generally do not suit straight patterns and cannot create natural curls.',
          usagePrecautions: precautions,
          missingInformation,
          alternativeGuidance: 'Consider lightweight conditioning or styling products matched to straight hair instead.',
        };
      }
      break;

    case 'Scalp-care cosmetic products':
      if (
        ['Oily', 'Dry', 'Sensitive'].includes(scalpType) ||
        concerns.some((c) => ['Oily scalp appearance', 'Dry-feeling scalp', 'Product buildup'].includes(c)) ||
        goals.includes('Gentle scalp comfort')
      ) {
        relevant = true;
        if (scalpType !== 'Unknown') addInfluence(`Scalp type: ${scalpType}`);
        whyParts.push('Supports cosmetic scalp comfort alongside gentle shampooing.');
        precautions.unshift(
          'Cosmetic scalp products do not diagnose or treat dandruff, infections, or medical scalp conditions. Consult a professional for persistent symptoms.'
        );
      }
      break;

    default:
      break;
  }

  if (!relevant) return null;

  let suitability = HAIR_SUITABILITY.POSSIBLE_MATCH;
  if (!hasCoreInfo && concernsAddressed.length === 0) {
    suitability = HAIR_SUITABILITY.INSUFFICIENT_INFO;
  } else if (strongMatch && context.fragrancePreference !== 'fragrance_free') {
    suitability = HAIR_SUITABILITY.GOOD_MATCH;
  } else if (strongMatch && context.fragrancePreference === 'fragrance_free') {
    // We cannot confirm fragrance-free retail availability without product entries.
    suitability = HAIR_SUITABILITY.POSSIBLE_MATCH;
    missingInformation.push('Fragrance-free preference cannot be verified at the category level; inspect retail product labels (INCI).');
  }

  // Downgrade Shampoo/Scalp-care caution notes for Sensitive scalp.
  if (scalpType === 'Sensitive' && categoryKey === 'Scalp-care cosmetic products') {
    suitability = HAIR_SUITABILITY.POSSIBLE_MATCH;
    precautions.unshift('Sensitive scalp noted: patch test any leave-on scalp product before wider use.');
  }

  return {
    category: categoryKey,
    type: 'category_guidance',
    suitability,
    purpose: meta.purpose,
    usageBasics: meta.usageBasics,
    influencedBy: [...new Set(influencedBy)],
    concernsAddressed: [...new Set(concernsAddressed)],
    whyRelevant: whyParts.join(' ') || `May support your haircare routine in the ${categoryKey} category.`,
    usagePrecautions: [...new Set(precautions)],
    missingInformation: [...new Set(missingInformation)],
    alternativeGuidance:
      categoryKey === 'Hair oil'
        ? 'If oils feel heavy or cause buildup, a lightweight leave-in conditioner or small amount of smoothing serum may be easier to manage.'
        : categoryKey === 'Hair mask'
          ? 'If heavy masks weigh hair down, stick with a lightweight rinse-out conditioner.'
          : 'Adjust texture weight (lighter vs richer) based on how your hair feels after air-drying.',
  };
}

function evaluateFutureHairProduct(product, context) {
  const { hairType, porosity, scalpType, concerns, fragrancePreference, knownSensitivities } = context;
  const conflicts = [];
  const missingInformation = [];
  const precautions = ['Always patch test and follow actual retail packaging instructions.'];
  const ings = Array.isArray(product.keyIngredients) ? product.keyIngredients : [];
  const influencedBy = [];

  for (const sens of knownSensitivities) {
    const lowerSens = sens.toLowerCase();
    const hit = ings.find((ing) => String(ing).toLowerCase().includes(lowerSens));
    if (hit) conflicts.push(`Matches user-reported sensitivity/exclusion "${sens}" (${hit}).`);
  }
  if (conflicts.length > 0) {
    return {
      productId: product.productId,
      productName: product.productName,
      category: product.category,
      type: 'product_match',
      suitability: HAIR_SUITABILITY.NOT_RECOMMENDED,
      influencedBy: [`Known sensitivities: ${knownSensitivities.join(', ')}`],
      concernsAddressed: [],
      whyRelevant: 'Conflicts with a user-reported sensitivity or ingredient exclusion.',
      usagePrecautions: precautions,
      missingInformation: ['Brands, prices, and exact concentrations are not verified unless supplied.'],
      exclusionConflicts: conflicts,
      alternativeGuidance: 'Review another product in the same category without this ingredient.',
    };
  }

  if (fragrancePreference === 'fragrance_free' && product.fragranceFree !== true) {
    missingInformation.push('Fragrance-free status could not be confirmed for this product entry.');
    return {
      productId: product.productId,
      productName: product.productName,
      category: product.category,
      type: 'product_match',
      suitability: HAIR_SUITABILITY.INSUFFICIENT_INFO,
      influencedBy: ['Preference: Fragrance-free'],
      concernsAddressed: [],
      whyRelevant: 'Cannot verify fragrance-free status from available product data.',
      usagePrecautions: precautions,
      missingInformation,
      exclusionConflicts: [],
      alternativeGuidance: 'Inspect the retail INCI list for parfum/fragrance before use.',
    };
  }

  if (!Array.isArray(product.hairTypes) || product.hairTypes.length === 0 || ings.length === 0) {
    missingInformation.push('Product entry is missing supported hair types or key ingredients.');
    return {
      productId: product.productId,
      productName: product.productName,
      category: product.category,
      type: 'product_match',
      suitability: HAIR_SUITABILITY.INSUFFICIENT_INFO,
      influencedBy,
      concernsAddressed: [],
      whyRelevant: 'Insufficient product metadata to determine suitability.',
      usagePrecautions: precautions,
      missingInformation,
      exclusionConflicts: [],
      alternativeGuidance: 'Check the product packaging directly.',
    };
  }

  let hairMatch = false;
  if (hairType !== 'Unknown') {
    influencedBy.push(`Hair type: ${hairType}`);
    if (!product.hairTypes.includes(hairType)) {
      return {
        productId: product.productId,
        productName: product.productName,
        category: product.category,
        type: 'product_match',
        suitability: HAIR_SUITABILITY.NOT_RECOMMENDED,
        influencedBy,
        concernsAddressed: [],
        whyRelevant: `Product entry does not list ${hairType} hair among supported types.`,
        usagePrecautions: precautions,
        missingInformation,
        exclusionConflicts: [`Unsupported hair type (${hairType}).`],
        alternativeGuidance: 'Look for an option listing your hair type.',
      };
    }
    hairMatch = true;
  }

  const porosityMatch = porosity === 'Unknown' || !Array.isArray(product.porosities) || product.porosities.includes(porosity);
  if (porosity !== 'Unknown' && Array.isArray(product.porosities) && product.porosities.length > 0) {
    influencedBy.push(`Porosity: ${porosity}`);
  }
  if (scalpType !== 'Unknown') influencedBy.push(`Scalp type: ${scalpType}`);

  const matchedConcerns = concerns.filter((c) => Array.isArray(product.concerns) && product.concerns.includes(c));
  const suitability =
    hairMatch && porosityMatch && (concerns.length === 0 || matchedConcerns.length > 0)
      ? HAIR_SUITABILITY.GOOD_MATCH
      : HAIR_SUITABILITY.POSSIBLE_MATCH;

  return {
    productId: product.productId,
    productName: product.productName,
    category: product.category,
    type: 'product_match',
    suitability,
    influencedBy,
    concernsAddressed: matchedConcerns,
    whyRelevant: `Matches ${[hairMatch ? `${hairType} hair` : null, matchedConcerns.length ? matchedConcerns.join(', ') : null].filter(Boolean).join(' and ') || 'general haircare criteria'}.`,
    usagePrecautions: precautions,
    missingInformation,
    exclusionConflicts: [],
    alternativeGuidance: 'Compare texture weight against your strand thickness and porosity.',
  };
}

/**
 * Generates deterministic, explainable haircare recommendations strictly from
 * hair profile attributes (never inherits skinType from SkinProfile).
 */
function generateHairRecommendations({ hairProfile = null, overrides = {}, productsOverride = null } = {}) {
  const hairType = overrides.hairType || hairProfile?.hairType?.value || 'Unknown';
  const subcategory = overrides.subcategory !== undefined
    ? overrides.subcategory
    : hairProfile?.hairType?.subcategory || '';
  const porosity = overrides.porosity || hairProfile?.porosity?.value || 'Unknown';
  const scalpType = overrides.scalpType || hairProfile?.scalpType?.value || 'Unknown';
  const concerns = Array.isArray(overrides.concerns)
    ? overrides.concerns
    : (Array.isArray(hairProfile?.concerns) ? hairProfile.concerns.map((c) => (typeof c === 'string' ? c : c.value)) : []);
  const prefs = hairProfile?.preferences || {};
  const goals = Array.isArray(overrides.goals) ? overrides.goals : (Array.isArray(prefs.goals) ? prefs.goals : []);
  const chemicalHistory = Array.isArray(overrides.chemicalHistory)
    ? overrides.chemicalHistory
    : (Array.isArray(prefs.chemicalHistory) ? prefs.chemicalHistory : []);
  const strandThickness = overrides.strandThickness || prefs.strandThickness || '';
  const fragrancePreference = overrides.fragrancePreference || prefs.fragrancePreference || 'no_preference';
  const knownSensitivities = normalizeTerms(
    overrides.knownSensitivities !== undefined ? overrides.knownSensitivities : prefs.knownSensitivities
  );

  const hasCoreInfo =
    hairType !== 'Unknown' || porosity !== 'Unknown' || scalpType !== 'Unknown' || concerns.length > 0;

  const context = {
    hairType,
    subcategory,
    porosity,
    scalpType,
    concerns: [...new Set(concerns.filter((c) => HAIR_CONCERN_RULES[c]))],
    goals,
    chemicalHistory,
    strandThickness,
    fragrancePreference,
    knownSensitivities,
    hasCoreInfo,
  };

  const categoryRecommendations = HAIRCARE_CATEGORIES.map((c) =>
    evaluateCategorySuitability(c.key, context)
  ).filter(Boolean);

  const catalogPool = Array.isArray(productsOverride) ? productsOverride : getVerifiedHaircareProducts();
  const productRecommendations = catalogPool
    .map((p) => evaluateFutureHairProduct(p, context))
    .filter((entry) => entry && entry.suitability !== HAIR_SUITABILITY.NOT_RECOMMENDED);
  const excludedProducts = catalogPool
    .map((p) => evaluateFutureHairProduct(p, context))
    .filter((entry) => entry && entry.suitability === HAIR_SUITABILITY.NOT_RECOMMENDED);

  const ingredientGroups = [...new Set(
    context.concerns.flatMap((c) => HAIR_CONCERN_RULES[c]?.relevantIngredientGroups || [])
  )]
    .map((id) => HAIR_INGREDIENT_GROUPS.find((g) => g.id === id))
    .filter(Boolean);

  const notices = [];
  if (!hasCoreInfo) {
    notices.push(
      'Your hair profile is incomplete or unknown. General beginner category guidance is shown—complete your hair profile or guided self-check for more tailored suggestions.'
    );
  }
  if (catalogPool.length === 0) {
    notices.push(
      'Haircare product recommendations are currently unavailable because no matching haircare entries were found. Category-level educational guidance is shown instead—no products, brands, or prices are invented.'
    );
  } else {
    notices.push(
      `Haircare product matches reflect non-branded formulation references (${catalogPool.length} entries)—brands, prices, and store links are excluded; always inspect the retail INCI label.`
    );
  }
  if (fragrancePreference === 'fragrance_free') {
    notices.push('Fragrance-free preference recorded: always verify the retail INCI list for parfum or essential oils.');
  }
  if (knownSensitivities.length > 0) {
    notices.push(`User-reported sensitivities noted (${knownSensitivities.join(', ')}): inspect actual product labels carefully.`);
  }

  return {
    success: true,
    runtime: {
      engine: 'hair-deterministic-rules-v1',
      requiresLlm: false,
      externalAiUsed: false,
      independentFromSkinProfile: true,
    },
    productCatalogAvailable: catalogPool.length > 0,
    haircareProductCount: catalogPool.length,
    profileSummary: {
      hairType,
      subcategory,
      porosity,
      scalpType,
      concerns: context.concerns,
      goals,
      chemicalHistory,
      strandThickness,
      fragrancePreference,
      knownSensitivities,
      hasCoreInfo,
    },
    notices,
    categoryRecommendations,
    productRecommendations,
    excludedProducts,
    guidance: {
      hairTypeGuide: HAIR_TYPE_GUIDE[hairType] || HAIR_TYPE_GUIDE.Unknown,
      porosityGuide: POROSITY_GUIDE[porosity] || POROSITY_GUIDE.Unknown,
      scalpTypeGuide: SCALP_TYPE_GUIDE[scalpType] || SCALP_TYPE_GUIDE.Unknown,
      concernGuides: context.concerns.map((c) => HAIR_CONCERN_RULES[c]).filter(Boolean),
      relevantIngredientGroups: ingredientGroups,
    },
    suitabilityCategories: Object.values(HAIR_SUITABILITY),
    disclaimer: HAIR_EDUCATION_DISCLAIMER,
  };
}

function explainHairCategory(categoryName, options = {}) {
  const matched = HAIRCARE_CATEGORIES.find(
    (c) => c.key.toLowerCase() === String(categoryName || '').trim().toLowerCase()
  );
  if (!matched) return null;

  const full = generateHairRecommendations(options);
  const existing = full.categoryRecommendations.find((item) => item.category === matched.key);
  if (existing) {
    return {
      success: true,
      runtime: full.runtime,
      productCatalogAvailable: full.productCatalogAvailable,
      profileSummary: full.profileSummary,
      explanation: existing,
      disclaimer: HAIR_EDUCATION_DISCLAIMER,
    };
  }

  return {
    success: true,
    runtime: full.runtime,
    productCatalogAvailable: full.productCatalogAvailable,
    profileSummary: full.profileSummary,
    explanation: {
      category: matched.key,
      type: 'category_guidance',
      suitability: HAIR_SUITABILITY.INSUFFICIENT_INFO,
      purpose: matched.purpose,
      usageBasics: matched.usageBasics,
      influencedBy: [],
      concernsAddressed: [],
      whyRelevant: 'This optional category was not triggered by your current hair profile attributes or concerns.',
      usagePrecautions: ['Only add optional categories when they serve a clear comfort or styling goal.'],
      missingInformation: [
        'No verified haircare product entries exist in the current catalog yet.',
      ],
      alternativeGuidance: 'Focus on gentle Shampoo and Conditioner basics first if unsure.',
    },
    disclaimer: HAIR_EDUCATION_DISCLAIMER,
  };
}

module.exports = {
  HAIR_SUITABILITY,
  HAIRCARE_CATEGORIES,
  getVerifiedHaircareProducts,
  generateHairRecommendations,
  explainHairCategory,
};
