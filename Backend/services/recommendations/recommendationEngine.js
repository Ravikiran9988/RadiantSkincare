const {
  getCatalogProducts,
  getEverydayEssentials,
  getProductById,
} = require('./productCatalogService');
const {
  normalizeSkinTypeKey,
  getSkinTypeRule,
} = require('./skinTypeRules');
const {
  normalizeConcernKey,
  extractConcernKeys,
  getConcernRule,
} = require('./concernRules');
const {
  getIngredientById,
  matchesIngredientTerm,
  getIngredientContextForProduct,
  normalizeToken,
} = require('./ingredientKnowledge');

const SUITABILITY_CATEGORIES = {
  GOOD_MATCH: 'Good match',
  POSSIBLE_MATCH: 'Possible match',
  INSUFFICIENT_INFO: 'Insufficient information',
  NOT_RECOMMENDED: 'Not recommended based on known preferences or exclusions',
};

const NON_DIAGNOSTIC_DISCLAIMER =
  'Recommendations are deterministic, educational skincare suggestions based on non-branded formulation references and available profile inputs. They are not medical advice, diagnoses, or treatment plans. Consult a dermatologist for persistent, worsening, or medical skin concerns.';

const CLIMATE_GUIDANCE = {
  humid: {
    key: 'humid',
    label: 'Humid',
    guidance:
      'In humid air, lightweight gel or fluid textures often feel more comfortable than heavy occlusive creams. Keep daily broad-spectrum sunscreen and gentle cleansing consistent.',
    favoredCategories: ['Cleanser', 'Serum', 'Sunscreen'],
    favoredIngredientIds: ['niacinamide', 'hyaluronic-acid', 'salicylic-acid', 'green-tea'],
  },
  dry: {
    key: 'dry',
    label: 'Dry',
    guidance:
      'In dry air, seal humectants (like hyaluronic acid or glycerin) under a lipid-supporting moisturizer and avoid over-cleansing with harsh foaming washes.',
    favoredCategories: ['Moisturizer', 'Cleanser', 'Essence', 'Serum'],
    favoredIngredientIds: ['ceramides', 'squalane', 'glycerin', 'hyaluronic-acid', 'panthenol'],
  },
  sunny: {
    key: 'sunny',
    label: 'Sunny / High UV',
    guidance:
      'Prioritize daily morning broad-spectrum sunscreen with regular reapplication outdoors, and pair cautiously with antioxidant care. Remember exfoliating acids and retinoids increase sun sensitivity.',
    favoredCategories: ['Sunscreen', 'Serum', 'Moisturizer'],
    favoredIngredientIds: ['mineral-uv-filters', 'vitamin-c', 'niacinamide'],
  },
  cold: {
    key: 'cold',
    label: 'Cold',
    guidance:
      'Cold weather and indoor heating can make skin feel tight and flaky. Gentle, low-lather cleansing and richer barrier-supporting creams help maintain comfort.',
    favoredCategories: ['Moisturizer', 'Cleanser', 'Body Care', 'Essence'],
    favoredIngredientIds: ['ceramides', 'shea-butter', 'cholesterol-fatty-acids', 'squalane', 'panthenol'],
  },
  mild: {
    key: 'mild',
    label: 'Mild / Balanced',
    guidance:
      'Mild conditions allow a straightforward cleanse, hydrate, moisturize, and sunscreen routine adjusted gradually as seasons shift.',
    favoredCategories: ['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen'],
    favoredIngredientIds: ['glycerin', 'hyaluronic-acid', 'niacinamide', 'ceramides'],
  },
};

const VALID_CLIMATES = Object.keys(CLIMATE_GUIDANCE);
const VALID_BUDGETS = ['any', 'budget', 'mid_range', 'premium'];
const VALID_FRAGRANCE_PREFS = ['no_preference', 'fragrance_free'];

function isReliableAssessment(assessment) {
  if (!assessment || typeof assessment !== 'object') return false;
  const blockedStatuses = new Set(['PENDING', 'PROCESSING', 'UNAVAILABLE', 'FAILED', 'REQUIRES_REVIEW']);
  if (blockedStatuses.has(assessment.status)) return false;
  if (assessment.certainty && assessment.certainty !== 'clear') return false;
  return true;
}

function normalizeExclusions(rawExclusions = []) {
  const list = Array.isArray(rawExclusions)
    ? rawExclusions
    : typeof rawExclusions === 'string'
      ? rawExclusions.split(',')
      : [];
  const cleaned = [];
  let excludesFragrance = false;

  for (const item of list) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed) continue;
    const norm = normalizeToken(trimmed);
    if (!norm) continue;
    if (norm === 'fragrance' || norm === 'parfum' || norm === 'perfume' || norm === 'scent') {
      excludesFragrance = true;
    }
    if (!cleaned.some((c) => normalizeToken(c) === norm)) {
      cleaned.push(trimmed.slice(0, 80));
    }
  }
  return { exclusions: cleaned.slice(0, 30), excludesFragrance };
}

function resolveClimate(overrides, skinProfile, userPreferences, environmentalContext) {
  const candidates = [
    { value: overrides.climate, source: 'request_override' },
    { value: environmentalContext?.climateCategory, source: 'environmental_context' },
    { value: skinProfile?.climate?.value, source: skinProfile?.climate?.origin || 'skin_profile' },
    { value: userPreferences?.climatePreference, source: 'user_preferences' },
  ];
  for (const candidate of candidates) {
    if (typeof candidate.value === 'string' && VALID_CLIMATES.includes(candidate.value.trim().toLowerCase())) {
      const key = candidate.value.trim().toLowerCase();
      return {
        key,
        source: candidate.source,
        ...CLIMATE_GUIDANCE[key],
        temperatureC: Number.isFinite(Number(environmentalContext?.temperatureC))
          ? Number(environmentalContext.temperatureC)
          : null,
        humidity: Number.isFinite(Number(environmentalContext?.humidity))
          ? Number(environmentalContext.humidity)
          : null,
      };
    }
  }
  return null;
}

/**
 * Builds an explicit 5-layer-safe profile context distinguishing:
 * user-reported inputs, AI-estimated inputs, conflicts, and preferences.
 */
function buildRecommendationContext({
  userPreferences = null,
  skinProfile = null,
  latestAssessment = null,
  overrides = {},
  environmentalContext = null,
} = {}) {
  const conflicts = [];
  const dataNotices = [];

  const profileSkinVal = skinProfile?.skinType?.value || '';
  const profileSkinOrigin = skinProfile?.skinType?.origin || 'unknown';
  const profileSkinKey = normalizeSkinTypeKey(profileSkinVal);

  const overrideSkinKey =
    overrides.skinType !== undefined && overrides.skinType !== null && overrides.skinType !== ''
      ? normalizeSkinTypeKey(overrides.skinType)
      : null;

  // Inspect latest assessment transparently without treating uncertain AI outputs as confirmed.
  const assessmentExists = Boolean(latestAssessment && typeof latestAssessment === 'object');
  const assessmentReliable = assessmentExists ? isReliableAssessment(latestAssessment) : false;
  const assessmentMethod = assessmentExists ? latestAssessment.method : null;
  const assessmentSkinRaw = latestAssessment?.result?.skinType?.value || null;
  const assessmentSkinKey = assessmentSkinRaw ? normalizeSkinTypeKey(assessmentSkinRaw) : 'Uncertain';
  const assessmentSkinUncertain = Boolean(
    assessmentExists &&
      (!assessmentReliable ||
        latestAssessment?.result?.skinType?.uncertain ||
        assessmentSkinKey === 'Uncertain')
  );

  // Build AI-estimated layer (always separated from user-reported inputs).
  const aiEstimatedLayer = {
    available: Boolean(assessmentExists && assessmentMethod === 'ai'),
    assessmentId: assessmentExists && assessmentMethod === 'ai' ? String(latestAssessment._id || latestAssessment.id || '') : null,
    status: assessmentExists && assessmentMethod === 'ai' ? latestAssessment.status : null,
    certainty: assessmentExists && assessmentMethod === 'ai' ? latestAssessment.certainty : null,
    skinTypeEstimate:
      assessmentExists && assessmentMethod === 'ai' && assessmentSkinKey && assessmentSkinKey !== 'Uncertain'
        ? {
            value: assessmentSkinKey,
            confidence:
              typeof latestAssessment?.result?.skinType?.confidence === 'number'
                ? latestAssessment.result.skinType.confidence
                : null,
            uncertain: assessmentSkinUncertain,
            usedForMatching: false,
          }
        : null,
    possibleConcerns:
      assessmentExists && assessmentMethod === 'ai'
        ? (Array.isArray(latestAssessment?.result?.concerns) ? latestAssessment.result.concerns : [])
            .map((c) => {
              const key = normalizeConcernKey(c?.value);
              return {
                label: key ? `Possible concern: ${key}` : `Unclassified observation: ${c?.value || 'unknown'}`,
                value: key,
                rawLabel: c?.rawLabel || c?.value || null,
                confidence: typeof c?.confidence === 'number' ? c.confidence : null,
                usedForMatching: false,
              };
            })
        : [],
    note: null,
  };

  // Resolve effective skin type using strict precedence:
  // 1) explicit request override -> 2) self-reported SkinProfile -> 3) manual_estimated SkinProfile
  // -> 4) clear manual assessment -> 5) ai_estimated SkinProfile -> 6) clear AI assessment -> Uncertain.
  let effectiveSkinType = 'Uncertain';
  let effectiveSkinTypeOrigin = 'unknown';

  if (overrideSkinKey && overrideSkinKey !== 'Uncertain') {
    effectiveSkinType = overrideSkinKey;
    effectiveSkinTypeOrigin = 'user_override';
  } else if (profileSkinOrigin === 'self_reported' && profileSkinKey && profileSkinKey !== 'Uncertain') {
    effectiveSkinType = profileSkinKey;
    effectiveSkinTypeOrigin = 'self_reported';
  } else if (profileSkinOrigin === 'manual_estimated' && profileSkinKey && profileSkinKey !== 'Uncertain') {
    effectiveSkinType = profileSkinKey;
    effectiveSkinTypeOrigin = 'manual_estimated';
  } else if (
    assessmentExists &&
    assessmentMethod === 'manual' &&
    assessmentReliable &&
    assessmentSkinKey &&
    assessmentSkinKey !== 'Uncertain'
  ) {
    effectiveSkinType = assessmentSkinKey;
    effectiveSkinTypeOrigin = 'manual_estimated';
  } else if (profileSkinOrigin === 'ai_estimated' && profileSkinKey && profileSkinKey !== 'Uncertain') {
    if (assessmentExists && assessmentMethod === 'ai' && assessmentSkinUncertain) {
      dataNotices.push(
        'Latest AI assessment is uncertain; relying on previously saved profile estimate should be confirmed via manual assessment.'
      );
    } else {
      effectiveSkinType = profileSkinKey;
      effectiveSkinTypeOrigin = 'ai_estimated';
      if (aiEstimatedLayer.skinTypeEstimate) {
        aiEstimatedLayer.skinTypeEstimate.usedForMatching = true;
      }
    }
  } else if (
    assessmentExists &&
    assessmentMethod === 'ai' &&
    assessmentReliable &&
    !assessmentSkinUncertain &&
    assessmentSkinKey &&
    assessmentSkinKey !== 'Uncertain'
  ) {
    effectiveSkinType = assessmentSkinKey;
    effectiveSkinTypeOrigin = 'ai_estimated';
    if (aiEstimatedLayer.skinTypeEstimate) {
      aiEstimatedLayer.skinTypeEstimate.usedForMatching = true;
    }
  }

  // Flag conflict between user-confirmed skin type and clear AI estimate (user wins).
  if (
    ['user_override', 'self_reported', 'manual_estimated'].includes(effectiveSkinTypeOrigin) &&
    assessmentExists &&
    assessmentMethod === 'ai' &&
    assessmentSkinKey &&
    assessmentSkinKey !== 'Uncertain' &&
    assessmentSkinKey !== effectiveSkinType
  ) {
    conflicts.push(
      `Your confirmed skin type (${effectiveSkinType}) differs from the AI estimate (${assessmentSkinKey}). Recommendations prioritize your confirmed input.`
    );
  }

  // Flag uncertain AI assessment explicitly.
  if (assessmentExists && assessmentMethod === 'ai' && assessmentSkinUncertain) {
    aiEstimatedLayer.note =
      'AI assessment was marked uncertain or incomplete and was not treated as a confirmed skin type.';
    if (effectiveSkinType === 'Uncertain') {
      dataNotices.push(
        'Your latest AI assessment did not provide a reliable skin type. Complete a manual skin check or select a skin type to narrow recommendations.'
      );
    }
  }

  // Collect concerns cleanly with origin attribution.
  const userReportedConcerns = [];
  const profileAiConcerns = [];

  if (Array.isArray(overrides.concerns) && overrides.concerns.length > 0) {
    for (const item of overrides.concerns) {
      const key = normalizeConcernKey(item);
      if (key && !userReportedConcerns.includes(key)) userReportedConcerns.push(key);
    }
  } else if (typeof overrides.concerns === 'string' && overrides.concerns.trim()) {
    for (const key of extractConcernKeys(overrides.concerns)) {
      if (!userReportedConcerns.includes(key)) userReportedConcerns.push(key);
    }
  } else if (Array.isArray(skinProfile?.concerns)) {
    for (const entry of skinProfile.concerns) {
      const key = normalizeConcernKey(entry?.value);
      if (!key) continue;
      if (entry.origin === 'ai_estimated') {
        if (!profileAiConcerns.includes(key)) profileAiConcerns.push(key);
      } else if (!userReportedConcerns.includes(key)) {
        userReportedConcerns.push(key);
      }
    }
  }

  const aiConcernsUsed = [];
  const includeUncertainAi = Boolean(overrides.includeUncertainAi);
  const usingOverrideConcerns =
    (Array.isArray(overrides.concerns) && overrides.concerns.length > 0) ||
    (typeof overrides.concerns === 'string' && overrides.concerns.trim().length > 0);

  if (!usingOverrideConcerns) {
    for (const key of profileAiConcerns) {
      if (!userReportedConcerns.includes(key) && !aiConcernsUsed.includes(key)) {
        aiConcernsUsed.push(key);
      }
    }
    if (assessmentExists && assessmentMethod === 'ai' && (assessmentReliable || includeUncertainAi)) {
      for (const entry of aiEstimatedLayer.possibleConcerns) {
        if (entry.value && !userReportedConcerns.includes(entry.value) && !aiConcernsUsed.includes(entry.value)) {
          aiConcernsUsed.push(entry.value);
          entry.usedForMatching = true;
        }
      }
    }
  }

  const effectiveConcerns = [
    ...userReportedConcerns.map((key) => ({ key, origin: usingOverrideConcerns ? 'user_override' : 'self_reported' })),
    ...aiConcernsUsed.map((key) => ({ key, origin: 'ai_estimated' })),
  ];

  // Sensitivity handling.
  const sensitivityRaw = overrides.sensitivity || skinProfile?.sensitivity?.value || 'Unknown';
  const isSensitive =
    effectiveSkinType === 'Sensitive' ||
    String(sensitivityRaw).toLowerCase() === 'yes' ||
    userReportedConcerns.includes('Sensitivity');

  // Preferences & exclusions.
  const prefFragrance = VALID_FRAGRANCE_PREFS.includes(overrides.fragrancePreference)
    ? overrides.fragrancePreference
    : VALID_FRAGRANCE_PREFS.includes(userPreferences?.fragrancePreference)
      ? userPreferences.fragrancePreference
      : 'no_preference';

  const { exclusions, excludesFragrance } = normalizeExclusions(overrides.exclusions);
  const requiresFragranceFree = prefFragrance === 'fragrance_free' || excludesFragrance;

  const budgetRange = VALID_BUDGETS.includes(overrides.budgetRange)
    ? overrides.budgetRange
    : VALID_BUDGETS.includes(userPreferences?.budgetRange)
      ? userPreferences.budgetRange
      : 'any';

  const budgetStatus =
    budgetRange && budgetRange !== 'any'
      ? {
          requested: budgetRange,
          applied: false,
          reason:
            'This catalog contains non-branded formulation references without verified prices or retail data, so budget preferences cannot filter products by price.',
        }
      : {
          requested: 'any',
          applied: false,
          reason: 'No budget constraint requested.',
        };

  if (budgetRange && budgetRange !== 'any') {
    dataNotices.push(budgetStatus.reason);
  }

  const climate = resolveClimate(overrides, skinProfile, userPreferences, environmentalContext);

  const rawProductType = typeof overrides.productType === 'string' ? overrides.productType.trim() : '';
  const productTypeFilter =
    rawProductType && rawProductType !== 'Any Product' && rawProductType !== 'All Products'
      ? rawProductType
      : '';

  if (effectiveSkinType === 'Uncertain') {
    dataNotices.push(
      'Skin type is missing or uncertain; general gentle guidance is included alongside any concern-based matches.'
    );
  }

  if (skinProfile?.notes && String(skinProfile.notes).trim()) {
    dataNotices.push(
      'Free-text profile notes are stored for your reference only and are not automatically parsed as ingredient exclusions. Specify ingredients explicitly to enforce exclusions.'
    );
  }

  return {
    effectiveSkinType,
    effectiveSkinTypeOrigin,
    effectiveConcerns,
    userReportedConcerns,
    aiConcernsUsed,
    isSensitive,
    sensitivityValue: sensitivityRaw,
    requiresFragranceFree,
    fragrancePreference: prefFragrance,
    exclusions,
    budgetStatus,
    climate,
    productTypeFilter,
    conflicts,
    dataNotices,
    layers: {
      userReported: {
        skinType: overrideSkinKey && overrideSkinKey !== 'Uncertain'
          ? overrideSkinKey
          : profileSkinOrigin === 'self_reported' || profileSkinOrigin === 'manual_estimated'
            ? profileSkinKey
            : null,
        skinTypeSource:
          overrideSkinKey && overrideSkinKey !== 'Uncertain'
            ? 'request_override'
            : profileSkinOrigin === 'self_reported' || profileSkinOrigin === 'manual_estimated'
              ? profileSkinOrigin
              : null,
        concerns: userReportedConcerns,
        sensitivity: sensitivityRaw,
        fragrancePreference: prefFragrance,
        exclusions,
        budgetRange,
        climatePreference: climate?.key || null,
      },
      aiEstimated: aiEstimatedLayer,
    },
  };
}

function buildEducationalGuidance(context) {
  const skinRule = getSkinTypeRule(context.effectiveSkinType) || getSkinTypeRule('Uncertain');
  const concernGuidance = context.effectiveConcerns
    .map(({ key, origin }) => {
      const rule = getConcernRule(key);
      if (!rule) return null;
      return {
        concern: key,
        displayName: rule.displayName,
        sourceLabel:
          origin === 'ai_estimated' ? 'Possible concern (AI-estimated)' : 'User-reported concern',
        description: rule.description,
        careGuidance: rule.careGuidance,
        suitableCategories: rule.suitableCategories,
        relevantIngredients: rule.relevantIngredientIds
          .map((id) => getIngredientById(id))
          .filter(Boolean)
          .map((ing) => ({
            id: ing.id,
            name: ing.name,
            cosmeticPurpose: ing.cosmeticPurpose,
            usageContext: ing.usageContext,
            precautions: ing.precautions,
          })),
        cautionCharacteristics: rule.cautionCharacteristics,
        usagePrecautions: rule.usagePrecautions,
        cannotDetermine: rule.cannotDetermine,
      };
    })
    .filter(Boolean);

  return {
    skinTypeGuidance: skinRule,
    concernGuidance,
    climateGuidance: context.climate,
    disclaimer: NON_DIAGNOSTIC_DISCLAIMER,
  };
}

function evaluateProduct(product, context) {
  const reasons = [];
  const influencedBy = [];
  const concernsAddressed = [];
  const exclusionConflicts = [];
  const precautions = [];
  const limitations = [];
  const missingInformation = [];

  if (product.safetyNotes) {
    precautions.push(product.safetyNotes);
  }

  const ingredientContext = getIngredientContextForProduct(product.keyIngredients);
  for (const p of ingredientContext.precautions) {
    if (!precautions.includes(p)) precautions.push(p);
  }

  // Record explicit unavailable product metadata honestly.
  if (product.unavailableFields.includes('brand')) {
    missingInformation.push('Brand name is not provided in this non-branded catalog.');
  }
  if (product.unavailableFields.includes('price')) {
    missingInformation.push('Price and retail availability are not available.');
  }
  if (product.unavailableFields.includes('ingredientConcentrations')) {
    missingInformation.push('Exact ingredient concentrations are not listed.');
  }
  if (product.isCompleteRoutine) {
    limitations.push(
      'This entry represents a multi-step routine outline rather than a single formulation with an itemized ingredient list.'
    );
  }

  // 1. Check explicit ingredient exclusions first.
  const ingredientExclusions = context.exclusions.filter((term) => {
    const norm = normalizeToken(term);
    return !['fragrance', 'parfum', 'perfume', 'scent'].includes(norm);
  });

  if (ingredientExclusions.length > 0 && !product.isCompleteRoutine) {
    for (const term of ingredientExclusions) {
      const hitIngredient = product.keyIngredients.find((ing) => matchesIngredientTerm(ing, term));
      if (hitIngredient) {
        exclusionConflicts.push(
          `Excluded ingredient match: "${term}" matches listed key ingredient "${hitIngredient}".`
        );
      }
    }
  }

  if (exclusionConflicts.length > 0) {
    influencedBy.push(`Explicit ingredient exclusions: ${ingredientExclusions.join(', ')}`);
    return buildEvaluationResult(product, {
      suitability: SUITABILITY_CATEGORIES.NOT_RECOMMENDED,
      reasons: ['Conflicts with an explicit user ingredient exclusion.'],
      influencedBy,
      concernsAddressed,
      matchedIngredients: ingredientContext.matchedIngredients,
      exclusionConflicts,
      precautions,
      limitations,
      missingInformation,
      sortKey: { tier: 3, concernCount: 0, skinMatch: 0, ingredientCount: 0, climateMatch: 0 },
    });
  }

  // 2. Check skin type compatibility.
  const hasSkinTypes = Array.isArray(product.skinTypes) && product.skinTypes.length > 0;
  const effectiveSkin = context.effectiveSkinType;
  let skinTypeMatched = false;

  if (effectiveSkin && effectiveSkin !== 'Uncertain') {
    influencedBy.push(
      `Skin type: ${effectiveSkin} (${context.effectiveSkinTypeOrigin === 'ai_estimated' ? 'AI-estimated' : 'user-confirmed'})`
    );
    if (hasSkinTypes) {
      if (product.skinTypes.includes(effectiveSkin)) {
        skinTypeMatched = true;
        reasons.push(`Catalog lists ${effectiveSkin} among supported skin types.`);
      } else {
        exclusionConflicts.push(
          `Unsupported skin type: catalog lists ${product.skinTypes.join(', ')} rather than ${effectiveSkin}.`
        );
        return buildEvaluationResult(product, {
          suitability: SUITABILITY_CATEGORIES.NOT_RECOMMENDED,
          reasons: [`Does not list ${effectiveSkin} skin as supported in catalog data.`],
          influencedBy,
          concernsAddressed,
          matchedIngredients: ingredientContext.matchedIngredients,
          exclusionConflicts,
          precautions,
          limitations,
          missingInformation,
          sortKey: { tier: 3, concernCount: 0, skinMatch: 0, ingredientCount: 0, climateMatch: 0 },
        });
      }
    } else {
      missingInformation.push('Supported skin types are missing for this catalog entry.');
    }
  } else {
    limitations.push('Your skin type is uncertain or not yet set, so skin-type compatibility could not be verified.');
  }

  // 3. Check concern overlap.
  for (const { key, origin } of context.effectiveConcerns) {
    if (product.concerns.includes(key)) {
      concernsAddressed.push({
        concern: key,
        source: origin === 'ai_estimated' ? 'ai_estimated' : 'user_reported',
        label: origin === 'ai_estimated' ? `Possible concern (AI-estimated): ${key}` : `User-reported concern: ${key}`,
      });
      influencedBy.push(
        origin === 'ai_estimated' ? `Possible concern (AI-estimated): ${key}` : `User-reported concern: ${key}`
      );
    }
  }

  if (concernsAddressed.length > 0) {
    reasons.push(
      `Addresses ${concernsAddressed.map((c) => c.concern).join(', ')} in catalog concern tags.`
    );
  } else if (context.effectiveConcerns.length > 0) {
    limitations.push(
      `Does not explicitly list your requested concern(s): ${context.effectiveConcerns.map((c) => c.key).join(', ')}.`
    );
  }

  // 4. Identify verified ingredients relevant to matched concerns (only when not a Complete Routine bundle).
  const relevantMatchedIngredients = [];
  if (!product.isCompleteRoutine && product.keyIngredients.length > 0) {
    const concernTargetIds = new Set();
    for (const { concern } of concernsAddressed) {
      const rule = getConcernRule(concern);
      if (rule) {
        for (const id of rule.relevantIngredientIds) concernTargetIds.add(id);
      }
    }
    for (const matched of ingredientContext.matchedIngredients) {
      if (concernTargetIds.has(matched.id)) {
        relevantMatchedIngredients.push(matched);
      }
    }
    if (relevantMatchedIngredients.length > 0) {
      reasons.push(
        `Contains catalog-listed ingredients commonly associated with the target concern(s): ${relevantMatchedIngredients.map((i) => i.name).join(', ')}.`
      );
    }
  }

  // 5. Check fragrance-free preference honestly (missing data != safe, missing data != unsafe).
  if (context.requiresFragranceFree) {
    influencedBy.push('Preference: Fragrance-free');
    if (product.claims.fragranceFree.value === true) {
      reasons.push('Catalog text describes this formulation as fragrance-free (verify actual third-party label).');
    } else {
      missingInformation.push(product.claims.fragranceFree.note);
      return buildEvaluationResult(product, {
        suitability: SUITABILITY_CATEGORIES.INSUFFICIENT_INFO,
        reasons: [
          'Cannot confirm fragrance-free status from catalog data, so suitability cannot be established against your fragrance-free preference.',
          ...reasons,
        ],
        influencedBy,
        concernsAddressed,
        matchedIngredients: ingredientContext.matchedIngredients,
        exclusionConflicts: [],
        precautions: [
          'Inspect the full ingredient list (INCI) on the actual product packaging for fragrance/parfum before use.',
          ...precautions,
        ],
        limitations,
        missingInformation,
        sortKey: {
          tier: 2,
          concernCount: concernsAddressed.length,
          skinMatch: skinTypeMatched ? 1 : 0,
          ingredientCount: relevantMatchedIngredients.length,
          climateMatch: 0,
        },
      });
    }
  }

  // 6. Check missing core ingredient / skin-type metadata or routine bundles with active exclusions.
  if (product.isCompleteRoutine && ingredientExclusions.length > 0) {
    missingInformation.push(
      'Routine bundles do not enumerate individual formulation ingredients, so exclusion safety cannot be verified.'
    );
    return buildEvaluationResult(product, {
      suitability: SUITABILITY_CATEGORIES.INSUFFICIENT_INFO,
      reasons: [
        'Multi-step routine outline lacks itemized ingredients needed to check your exclusions.',
        ...reasons,
      ],
      influencedBy,
      concernsAddressed,
      matchedIngredients: [],
      exclusionConflicts: [],
      precautions,
      limitations,
      missingInformation,
      sortKey: {
        tier: 2,
        concernCount: concernsAddressed.length,
        skinMatch: skinTypeMatched ? 1 : 0,
        ingredientCount: 0,
        climateMatch: 0,
      },
    });
  }

  if (!hasSkinTypes || (!product.isCompleteRoutine && product.keyIngredients.length === 0)) {
    if (!product.isCompleteRoutine && product.keyIngredients.length === 0) {
      missingInformation.push('Key ingredients are missing for this catalog entry.');
    }
    return buildEvaluationResult(product, {
      suitability: SUITABILITY_CATEGORIES.INSUFFICIENT_INFO,
      reasons: [
        'Catalog entry is missing core compatibility or ingredient fields needed to confirm suitability.',
        ...reasons,
      ],
      influencedBy,
      concernsAddressed,
      matchedIngredients: ingredientContext.matchedIngredients,
      exclusionConflicts: [],
      precautions,
      limitations,
      missingInformation,
      sortKey: {
        tier: 2,
        concernCount: concernsAddressed.length,
        skinMatch: skinTypeMatched ? 1 : 0,
        ingredientCount: relevantMatchedIngredients.length,
        climateMatch: 0,
      },
    });
  }

  // 7. Climate alignment (informational bonus for deterministic ordering only).
  let climateMatch = 0;
  if (context.climate) {
    if (context.climate.favoredCategories.includes(product.productType)) {
      climateMatch = 1;
      influencedBy.push(`Climate context: ${context.climate.label}`);
      reasons.push(`Category (${product.productType}) aligns with general ${context.climate.label.toLowerCase()}-climate care.`);
    }
  }

  // 8. Final deterministic suitability tier assignment.
  let suitability = SUITABILITY_CATEGORIES.INSUFFICIENT_INFO;
  const hasAnyTargetConcern = context.effectiveConcerns.length > 0;
  const hasConcernMatch = concernsAddressed.length > 0;
  const userHasConfirmedSkinType =
    skinTypeMatched && context.effectiveSkinTypeOrigin !== 'ai_estimated';

  if (effectiveSkin === 'Uncertain' && !hasAnyTargetConcern) {
    suitability = SUITABILITY_CATEGORIES.INSUFFICIENT_INFO;
    reasons.push('Profile lacks both a confirmed skin type and specific cosmetic concerns.');
  } else if (
    skinTypeMatched &&
    (!hasAnyTargetConcern || hasConcernMatch) &&
    !product.isCompleteRoutine
  ) {
    // Check sensitive-skin caution on strong/exfoliating actives.
    if (context.isSensitive && ingredientContext.hasSensitiveCautionActive) {
      suitability = SUITABILITY_CATEGORIES.POSSIBLE_MATCH;
      precautions.unshift(
        'Contains an active ingredient that can irritate sensitive skin. Patch test first and introduce slowly.'
      );
      limitations.push(
        'Downgraded from Good match to Possible match because sensitivity was noted and this formula lists a stronger active.'
      );
    } else if (!userHasConfirmedSkinType && context.effectiveSkinTypeOrigin === 'ai_estimated') {
      suitability = SUITABILITY_CATEGORIES.POSSIBLE_MATCH;
      limitations.push(
        'Skin type currently relies on an AI estimate; confirm your skin type to strengthen match certainty.'
      );
    } else {
      suitability = SUITABILITY_CATEGORIES.GOOD_MATCH;
    }
  } else if (hasConcernMatch || (skinTypeMatched && product.isCompleteRoutine)) {
    suitability = SUITABILITY_CATEGORIES.POSSIBLE_MATCH;
    if (effectiveSkin === 'Uncertain') {
      limitations.push('Matched on concern(s) only because skin type is uncertain or unset.');
    }
  } else if (skinTypeMatched && hasAnyTargetConcern && !hasConcernMatch) {
    suitability = SUITABILITY_CATEGORIES.POSSIBLE_MATCH;
  }

  // Budget transparency note on every result when requested.
  if (context.budgetStatus.requested !== 'any') {
    limitations.push(context.budgetStatus.reason);
  }

  return buildEvaluationResult(product, {
    suitability,
    reasons,
    influencedBy: [...new Set(influencedBy)],
    concernsAddressed,
    matchedIngredients: ingredientContext.matchedIngredients,
    exclusionConflicts: [],
    precautions: [...new Set(precautions)],
    limitations: [...new Set(limitations)],
    missingInformation: [...new Set(missingInformation)],
    sortKey: {
      tier:
        suitability === SUITABILITY_CATEGORIES.GOOD_MATCH
          ? 0
          : suitability === SUITABILITY_CATEGORIES.POSSIBLE_MATCH
            ? 1
            : 2,
      concernCount: concernsAddressed.length,
      skinMatch: skinTypeMatched ? 1 : 0,
      ingredientCount: relevantMatchedIngredients.length,
      climateMatch,
    },
  });
}

function buildEvaluationResult(product, details) {
  return {
    product: {
      productId: product.productId,
      productName: product.productName,
      productType: product.productType,
      source: product.source,
      isCompleteRoutine: product.isCompleteRoutine,
      brand: product.brand,
      price: product.price,
      budgetTier: product.budgetTier,
      externalUrl: product.externalUrl,
      rating: product.rating,
      reviewCount: product.reviewCount,
      availability: product.availability,
      skinTypes: product.skinTypes,
      concerns: product.concerns,
      keyIngredients: product.keyIngredients,
      routineStepLabels: product.routineStepLabels,
      ingredientDataQuality: product.ingredientDataQuality,
      description: product.description,
      whyRecommended: product.whyRecommended,
      howToUse: product.howToUse,
      routine: product.routine,
      tips: product.tips,
      safetyNotes: product.safetyNotes,
      claims: product.claims,
      unavailableFields: product.unavailableFields,
    },
    suitability: details.suitability,
    explanation: {
      reasons: details.reasons,
      influencedBy: details.influencedBy,
      concernsAddressed: details.concernsAddressed,
      matchedIngredients: details.matchedIngredients,
      exclusionConflicts: details.exclusionConflicts,
      precautions: details.precautions,
      limitations: details.limitations,
      missingInformation: details.missingInformation,
    },
    _sortKey: details.sortKey,
  };
}

function compareEvaluations(a, b) {
  const ka = a._sortKey;
  const kb = b._sortKey;
  if (ka.tier !== kb.tier) return ka.tier - kb.tier;
  if (ka.concernCount !== kb.concernCount) return kb.concernCount - ka.concernCount;
  if (ka.skinMatch !== kb.skinMatch) return kb.skinMatch - ka.skinMatch;
  if (ka.ingredientCount !== kb.ingredientCount) return kb.ingredientCount - ka.ingredientCount;
  if (ka.climateMatch !== kb.climateMatch) return kb.climateMatch - ka.climateMatch;
  return String(a.product.productId).localeCompare(String(b.product.productId));
}

function stripSortKey(entry) {
  const { _sortKey, ...rest } = entry;
  return rest;
}

/**
 * Generates deterministic, explainable skincare recommendations using genuine
 * catalog data and separated profile/AI/rule/educational layers.
 */
async function generateRecommendations({
  userPreferences = null,
  skinProfile = null,
  latestAssessment = null,
  overrides = {},
  environmentalContext = null,
  limit = 6,
  productsOverride = null,
} = {}) {
  const clampedLimit = Math.min(Math.max(1, Number.isFinite(Number(limit)) ? Math.floor(Number(limit)) : 6), 24);
  const context = buildRecommendationContext({
    userPreferences,
    skinProfile,
    latestAssessment,
    overrides,
    environmentalContext,
  });

  const educationalGuidance = buildEducationalGuidance(context);
  const catalog = Array.isArray(productsOverride) ? productsOverride : await getCatalogProducts();
  const pool = context.productTypeFilter
    ? catalog.filter((p) => p.productType.toLowerCase() === context.productTypeFilter.toLowerCase())
    : catalog;

  const hasProfileSignal =
    context.effectiveSkinType !== 'Uncertain' || context.effectiveConcerns.length > 0;

  let recommendations = [];
  let insufficientInformation = [];
  let excludedRecommendations = [];
  let emptyReason = null;
  let fallbackEssentials = [];

  if (!hasProfileSignal) {
    emptyReason =
      'No confirmed skin type or cosmetic concerns are available yet. General foundational guidance is shown instead of personalized matches.';
    const essentials = await getEverydayEssentials();
    fallbackEssentials = essentials.slice(0, 6).map((item) => ({
      productId: item.productId,
      productName: item.productName,
      productType: item.productType,
      routine: item.routine,
      description: item.description,
      note: 'General beginner reference — not a personalized match.',
      unavailableFields: item.unavailableFields,
    }));
  } else {
    const evaluations = pool.map((product) => evaluateProduct(product, context));
    const hasConcerns = context.effectiveConcerns.length > 0;

    recommendations = evaluations
      .filter((entry) => {
        if (
          entry.suitability !== SUITABILITY_CATEGORIES.GOOD_MATCH &&
          entry.suitability !== SUITABILITY_CATEGORIES.POSSIBLE_MATCH
        ) {
          return false;
        }
        if (hasConcerns && entry.explanation.concernsAddressed.length === 0) {
          return false;
        }
        return true;
      })
      .sort(compareEvaluations)
      .slice(0, clampedLimit)
      .map(stripSortKey);

    insufficientInformation = evaluations
      .filter((entry) => entry.suitability === SUITABILITY_CATEGORIES.INSUFFICIENT_INFO)
      .filter((entry) => !hasConcerns || entry.explanation.concernsAddressed.length > 0)
      .sort(compareEvaluations)
      .slice(0, 6)
      .map(stripSortKey);

    excludedRecommendations = evaluations
      .filter((entry) => entry.suitability === SUITABILITY_CATEGORIES.NOT_RECOMMENDED)
      .filter((entry) => {
        if (entry.explanation.exclusionConflicts.some((c) => c.startsWith('Excluded ingredient match'))) {
          return true;
        }
        return !hasConcerns || entry.explanation.concernsAddressed.length > 0;
      })
      .sort(compareEvaluations)
      .slice(0, 6)
      .map(stripSortKey);

    if (recommendations.length === 0) {
      if (pool.length === 0) {
        emptyReason = `No catalog formulations were found in category "${context.productTypeFilter}".`;
      } else if (insufficientInformation.length > 0 && context.requiresFragranceFree) {
        emptyReason =
          'No formulations matched with verified fragrance-free status. See "Insufficient information" for entries whose fragrance status cannot be confirmed from catalog data.';
      } else if (excludedRecommendations.length > 0) {
        emptyReason =
          'All matching formulations were excluded based on your stated skin type or ingredient exclusions. Review educational guidance instead.';
      } else {
        emptyReason =
          'No suitable formulations matched your current combination of filters and profile data. Try broadening your category or reviewing the educational guidance below.';
      }
    }
  }

  return {
    success: true,
    runtime: {
      engine: 'deterministic-rules-v1',
      requiresLlm: false,
      externalAiUsed: false,
    },
    profileSummary: {
      effectiveSkinType: context.effectiveSkinType,
      effectiveSkinTypeOrigin: context.effectiveSkinTypeOrigin,
      effectiveConcerns: context.effectiveConcerns,
      isSensitive: context.isSensitive,
      requiresFragranceFree: context.requiresFragranceFree,
      exclusions: context.exclusions,
      productTypeFilter: context.productTypeFilter || null,
      budgetStatus: context.budgetStatus,
      climate: context.climate,
    },
    layers: {
      userReported: context.layers.userReported,
      aiEstimated: context.layers.aiEstimated,
      verifiedProductDataNote:
        'Catalog items are non-branded formulation references. Brand, price, retail links, ratings, reviews, and exact concentrations are not available and are never invented.',
      ruleBasedRecommendationNote:
        'Suitability categories are computed deterministically from catalog tags, skin-type rules, concern rules, and explicit user exclusions—without arbitrary percentage scores.',
      educationalGuidanceNote:
        'General skincare education is separated from product-specific claims and is not medical advice.',
    },
    conflicts: context.conflicts,
    dataNotices: context.dataNotices,
    recommendations,
    insufficientInformation,
    excludedRecommendations,
    emptyReason,
    fallbackEssentials,
    educationalGuidance,
    suitabilityCategories: Object.values(SUITABILITY_CATEGORIES),
  };
}

/**
 * Explains suitability for a single product against the user's profile context.
 */
async function explainSingleProduct(productOrId, contextOptions = {}) {
  const product =
    typeof productOrId === 'string' ? await getProductById(productOrId) : productOrId;
  if (!product) {
    return null;
  }

  const context = buildRecommendationContext(contextOptions);
  const evaluation = stripSortKey(evaluateProduct(product, context));
  const educationalGuidance = buildEducationalGuidance(context);

  return {
    success: true,
    runtime: {
      engine: 'deterministic-rules-v1',
      requiresLlm: false,
      externalAiUsed: false,
    },
    profileSummary: {
      effectiveSkinType: context.effectiveSkinType,
      effectiveSkinTypeOrigin: context.effectiveSkinTypeOrigin,
      effectiveConcerns: context.effectiveConcerns,
      isSensitive: context.isSensitive,
      requiresFragranceFree: context.requiresFragranceFree,
      exclusions: context.exclusions,
      budgetStatus: context.budgetStatus,
      climate: context.climate,
    },
    layers: {
      userReported: context.layers.userReported,
      aiEstimated: context.layers.aiEstimated,
    },
    conflicts: context.conflicts,
    dataNotices: context.dataNotices,
    evaluation,
    educationalGuidance,
  };
}

module.exports = {
  SUITABILITY_CATEGORIES,
  NON_DIAGNOSTIC_DISCLAIMER,
  CLIMATE_GUIDANCE,
  VALID_CLIMATES,
  VALID_BUDGETS,
  VALID_FRAGRANCE_PREFS,
  isReliableAssessment,
  normalizeExclusions,
  buildRecommendationContext,
  evaluateProduct,
  generateRecommendations,
  explainSingleProduct,
};
