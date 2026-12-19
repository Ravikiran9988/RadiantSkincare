const crypto = require('crypto');
const {
  SUITABILITY_CATEGORIES,
  NON_DIAGNOSTIC_DISCLAIMER,
  buildRecommendationContext,
  generateRecommendations,
  explainSingleProduct,
} = require('../recommendations/recommendationEngine');
const {
  getCatalogProducts,
  getEverydayEssentials,
  getProductById,
} = require('../recommendations/productCatalogService');
const { getIngredientContextForProduct } = require('../recommendations/ingredientKnowledge');
const { getSkinTypeRule } = require('../recommendations/skinTypeRules');
const { buildUsageGuidance, BEGINNER_EDUCATION_MODULES } = require('./usageEducationService');
const { buildSeasonalGuidance } = require('./seasonalGuidanceService');
const { TASK06_CONTRACT_VERSION } = require('../../models/SkincarePlan');

const ALLOWED_STEP_CATEGORIES = [
  'Cleanser',
  'Essence',
  'Serum',
  'Treatment',
  'Moisturizer',
  'Sunscreen',
  'Eye Care',
  'Body Care',
];

const CATEGORY_PURPOSE = {
  Cleanser: 'Removes surface oil, sweat, sunscreen, and daily debris gently without stripping comfort.',
  Essence: 'Adds a light water-based hydration layer before serum or moisturizer.',
  Serum: 'Delivers targeted cosmetic ingredients suited to your reported concerns.',
  Treatment: 'Provides optional, focused cosmetic care introduced gradually as tolerated.',
  Moisturizer: 'Supports hydration comfort and helps reduce surface moisture loss.',
  Sunscreen: 'Provides daily daytime UV protection as the final morning step.',
  'Eye Care': 'Offers gentle hydration or cosmetic care suited for the delicate eye area.',
  'Body Care': 'Supports hydration or surface smoothing on body skin.',
};

const AM_TARGET_CONCERNS = new Set(['Dullness', 'Dark Spots', 'Dehydration', 'Oiliness', 'Redness', 'Sensitivity']);
const PM_TARGET_CONCERNS = new Set(['Acne & Breakouts', 'Uneven Texture', 'Pores', 'Signs of Aging', 'Dark Spots', 'Dryness', 'Barrier Support']);

function makeStepId(timeOfDay, category, slug = '') {
  const safeCat = String(category || 'step').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const suffix = slug ? `-${slug}` : `-${crypto.randomBytes(3).toString('hex')}`;
  return `${String(timeOfDay || 'AM').toLowerCase()}-${safeCat}${suffix}`.slice(0, 80);
}

function buildDifferenceNote(candidate, primary) {
  const notes = [];
  if (candidate.product.productType && primary && candidate.product.productType !== primary.product.productType) {
    notes.push(`Category: ${candidate.product.productType} vs ${primary.product.productType}`);
  }
  const candIngs = candidate.product.keyIngredients || [];
  const primIngs = primary ? primary.product.keyIngredients || [] : [];
  const uniqueCand = candIngs.filter((ing) => !primIngs.includes(ing)).slice(0, 2);
  if (uniqueCand.length > 0) {
    notes.push(`Different key ingredient(s): ${uniqueCand.join(', ')}`);
  }
  if (candidate.product.routine && primary && candidate.product.routine !== primary.product.routine) {
    notes.push(`Listed routine timing: ${candidate.product.routine}`);
  }
  if (candidate.suitability !== primary?.suitability) {
    notes.push(`Suitability: ${candidate.suitability}`);
  }
  if (notes.length === 0) {
    notes.push('Alternative non-branded formulation reference in the same category.');
  }
  return notes.join(' · ').slice(0, 260);
}

function pickAlternatives(rankedCandidates, primary) {
  return rankedCandidates
    .filter((item) => !primary || item.product.productId !== primary.product.productId)
    .slice(0, 3)
    .map((entry) => ({
      productId: entry.product.productId,
      productName: entry.product.productName,
      productType: entry.product.productType,
      suitability: entry.suitability,
      differenceNote: buildDifferenceNote(entry, primary),
      price: null,
      keyIngredients: entry.product.keyIngredients || [],
      unavailableFields: entry.product.unavailableFields || [],
    }));
}

function hasStrongActive(product) {
  if (!product || product.isCompleteRoutine) return false;
  return getIngredientContextForProduct(product.keyIngredients || []).hasExfoliatingOrStrongActive;
}

function matchesTimeOfDay(product, timeOfDay) {
  const routine = String(product.routine || '').toUpperCase();
  if (!routine) return true;
  if (timeOfDay === 'AM') return routine.includes('AM');
  return routine.includes('PM');
}

function formatStep({
  stepId,
  order,
  timeOfDay,
  category,
  stepName,
  isCore,
  isOptional,
  isCustom = false,
  nonPersonalized = false,
  purpose,
  whyRelevant,
  selectedEntry = null,
  alternatives = [],
  extraCautions = [],
  budgetStatus = null,
}) {
  const product = selectedEntry ? selectedEntry.product : null;
  const usageGuidance = buildUsageGuidance(category, product);
  const cautions = [...new Set([
    ...(selectedEntry?.explanation?.precautions || []),
    ...extraCautions,
  ])];

  if (budgetStatus && budgetStatus.requested && budgetStatus.requested !== 'any') {
    cautions.push(budgetStatus.reason);
  }

  return {
    stepId: stepId || makeStepId(timeOfDay, category, isCore ? 'core' : ''),
    order,
    timeOfDay,
    category,
    stepName,
    isCore: Boolean(isCore),
    isOptional: Boolean(isOptional),
    isCustom: Boolean(isCustom),
    nonPersonalized: Boolean(nonPersonalized),
    purpose: purpose || CATEGORY_PURPOSE[category] || 'Supports your skincare goals.',
    whyRelevant:
      whyRelevant ||
      (selectedEntry?.explanation?.reasons?.[0] ||
        'Included as part of a simple, balanced skincare framework.'),
    suggestedProductId: product ? product.productId : null,
    suggestedProductName: product ? product.productName : null,
    selectedProductUnavailable: false,
    selectedSuitability: selectedEntry ? selectedEntry.suitability : null,
    selectedKeyIngredients: product?.keyIngredients || [],
    alternatives,
    usageGuidance,
    cautions: cautions.slice(0, 6),
    unavailableFields: product?.unavailableFields || ['brand', 'price', 'externalUrl', 'ingredientConcentrations'],
  };
}

function buildProfileSnapshot(context, latestAssessment, skinProfile) {
  return {
    effectiveSkinType: context.effectiveSkinType,
    effectiveSkinTypeOrigin: context.effectiveSkinTypeOrigin,
    effectiveConcerns: context.effectiveConcerns.map((c) => c.key),
    concernDetails: context.effectiveConcerns,
    sensitivity: context.sensitivityValue,
    isSensitive: context.isSensitive,
    fragrancePreference: context.fragrancePreference,
    exclusions: context.exclusions,
    budgetRange: context.budgetStatus.requested,
    climate: context.climate?.key || '',
    skinProfileUpdatedAt: skinProfile?.updatedAt ? new Date(skinProfile.updatedAt).toISOString() : null,
    latestAssessmentId: latestAssessment?._id ? String(latestAssessment._id) : latestAssessment?.id || null,
    latestAssessmentCreatedAt: latestAssessment?.createdAt
      ? new Date(latestAssessment.createdAt).toISOString()
      : null,
    latestAssessmentStatus: latestAssessment?.status || null,
    latestAssessmentMethod: latestAssessment?.method || null,
  };
}

/**
 * Generates a personalized AM/PM skincare plan built directly on top of Task 03A's
 * deterministic recommendation engine without duplicating scoring or matching logic.
 */
async function generateSkincarePlan({
  userPreferences = null,
  skinProfile = null,
  latestAssessment = null,
  planPreferences = {},
  weatherData = null,
  previousPlan = null,
} = {}) {
  const planComplexity = planPreferences.planComplexity === 'minimal' ? 'minimal' : 'balanced';
  const includeOptionalActives =
    planPreferences.includeOptionalActives !== undefined
      ? Boolean(planPreferences.includeOptionalActives)
      : true;

  const overrides = {
    fragrancePreference: planPreferences.fragrancePreference || userPreferences?.fragrancePreference,
    budgetRange: planPreferences.budgetRange || userPreferences?.budgetRange,
    exclusions: Array.isArray(planPreferences.exclusions) ? planPreferences.exclusions : [],
    climate: planPreferences.climatePreference || undefined,
  };

  // Reuse Task 03A's recommendation engine as the single source of truth.
  const engineOutput = await generateRecommendations({
    userPreferences,
    skinProfile,
    latestAssessment,
    overrides,
    environmentalContext: weatherData?.isLiveWeather ? weatherData : null,
    limit: 24,
  });

  const context = buildRecommendationContext({
    userPreferences,
    skinProfile,
    latestAssessment,
    overrides,
    environmentalContext: weatherData?.isLiveWeather ? weatherData : null,
  });

  const hasProfileSignal =
    context.effectiveSkinType !== 'Uncertain' || context.effectiveConcerns.length > 0;

  const warnings = [];
  const budgetStatus = engineOutput.profileSummary.budgetStatus;
  const seasonalGuidance = buildSeasonalGuidance({
    weather: weatherData,
    manualClimate: planPreferences.climatePreference || context.climate?.key || null,
  });

  // Fetch category-scoped matches from Task 03A (excludes "Not recommended" items automatically).
  async function fetchCategoryPool(category, timeOfDay) {
    const res = await generateRecommendations({
      userPreferences,
      skinProfile,
      latestAssessment,
      overrides: { ...overrides, productType: category },
      environmentalContext: weatherData?.isLiveWeather ? weatherData : null,
      limit: 12,
    });
    const combined = [...(res.recommendations || [])];
    const timeAligned = combined.filter((entry) => matchesTimeOfDay(entry.product, timeOfDay));
    return {
      ranked: timeAligned.length > 0 ? timeAligned : combined,
      insufficient: res.insufficientInformation || [],
      excludedCount: (res.excludedRecommendations || []).length,
    };
  }

  let amSteps = [];
  let pmSteps = [];
  let suggestedFocus = [];
  let recommendedCategories = ['Cleanser', 'Moisturizer', 'Sunscreen'];

  if (!hasProfileSignal) {
    // Honest beginner starter outline with non-personalized everyday essentials.
    const essentials = await getEverydayEssentials();
    const findEssential = (type) => essentials.find((item) => item.productType === type) || null;
    const toEssentialEntry = (item) =>
      item
        ? {
            product: item,
            suitability: SUITABILITY_CATEGORIES.INSUFFICIENT_INFO,
            explanation: {
              reasons: ['General beginner reference — not a personalized skin-type match.'],
              precautions: item.safetyNotes ? [item.safetyNotes] : [],
            },
          }
        : null;

    const cleanser = toEssentialEntry(findEssential('Cleanser'));
    const moisturizer = toEssentialEntry(findEssential('Moisturizer'));
    const sunscreen = toEssentialEntry(findEssential('Sunscreen'));

    amSteps = [
      formatStep({
        stepId: 'am-cleanser-core',
        order: 1,
        timeOfDay: 'AM',
        category: 'Cleanser',
        stepName: 'Gentle Cleansing',
        isCore: true,
        isOptional: false,
        nonPersonalized: true,
        whyRelevant: 'Starting gently helps keep skin comfortable while you complete your skin profile.',
        selectedEntry: cleanser,
        budgetStatus,
      }),
      formatStep({
        stepId: 'am-moisturizer-core',
        order: 2,
        timeOfDay: 'AM',
        category: 'Moisturizer',
        stepName: 'Daily Moisturizing',
        isCore: true,
        isOptional: false,
        nonPersonalized: true,
        whyRelevant: 'Simple daily moisturizing supports comfort across most skin types.',
        selectedEntry: moisturizer,
        budgetStatus,
      }),
      formatStep({
        stepId: 'am-sunscreen-core',
        order: 3,
        timeOfDay: 'AM',
        category: 'Sunscreen',
        stepName: 'Sun Protection',
        isCore: true,
        isOptional: false,
        nonPersonalized: true,
        whyRelevant: 'Daily morning sun protection is a foundational cosmetic habit regardless of skin type.',
        selectedEntry: sunscreen,
        budgetStatus,
      }),
    ];

    pmSteps = [
      formatStep({
        stepId: 'pm-cleanser-core',
        order: 1,
        timeOfDay: 'PM',
        category: 'Cleanser',
        stepName: 'Evening Cleansing',
        isCore: true,
        isOptional: false,
        nonPersonalized: true,
        whyRelevant: 'Removes daytime sunscreen, sweat, and buildup before bed.',
        selectedEntry: cleanser,
        budgetStatus,
      }),
      formatStep({
        stepId: 'pm-moisturizer-core',
        order: 2,
        timeOfDay: 'PM',
        category: 'Moisturizer',
        stepName: 'Evening Moisturizing',
        isCore: true,
        isOptional: false,
        nonPersonalized: true,
        whyRelevant: 'Helps maintain comfortable overnight hydration while learning your skin type.',
        selectedEntry: moisturizer,
        budgetStatus,
      }),
    ];

    suggestedFocus = [
      'Start with simple, gentle basics (cleanser, moisturizer, sunscreen).',
      'Complete your Skin Profile or manual self-check to unlock concern-tailored suggestions.',
    ];
    warnings.push(
      'Your skin profile is incomplete or uncertain, so this starter outline uses non-personalized everyday essentials.'
    );
  } else {
    const skinRule = getSkinTypeRule(context.effectiveSkinType);
    const concernKeys = context.effectiveConcerns.map((c) => c.key);

    suggestedFocus = [
      skinRule ? `Skin-type focus: ${skinRule.label}` : 'Balanced gentle care',
      ...(concernKeys.length > 0
        ? [`Self-reported/active concerns: ${concernKeys.join(', ')}`]
        : ['Focus on steady foundational hydration and sun protection']),
    ];

    const [amCleansers, amMoisturizers, amSunscreens, pmCleansers, pmMoisturizers] =
      await Promise.all([
        fetchCategoryPool('Cleanser', 'AM'),
        fetchCategoryPool('Moisturizer', 'AM'),
        fetchCategoryPool('Sunscreen', 'AM'),
        fetchCategoryPool('Cleanser', 'PM'),
        fetchCategoryPool('Moisturizer', 'PM'),
      ]);

    const emptyCategoryCaution = (category, pool) => {
      if (pool.ranked.length > 0) return [];
      if (pool.insufficient.length > 0 && context.requiresFragranceFree) {
        return [`No catalog ${category.toLowerCase()} confirmed fragrance-free status; inspect actual product packaging.`];
      }
      if (pool.excludedCount > 0) {
        return [`Matching ${category.toLowerCase()} entries conflicted with your exclusions or skin type.`];
      }
      return [`No catalog ${category.toLowerCase()} matched your current combination of profile settings.`];
    };

    const pickFirst = (pool) => (pool.ranked.length > 0 ? pool.ranked[0] : null);
    const usedActiveIds = [];

    const amCleanserEntry = pickFirst(amCleansers);
    const amMoisturizerEntry = pickFirst(amMoisturizers);
    const amSunscreenEntry = pickFirst(amSunscreens);
    const pmCleanserEntry = pickFirst(pmCleansers);
    const pmMoisturizerEntry = pickFirst(pmMoisturizers);

    if (amCleanserEntry && hasStrongActive(amCleanserEntry.product)) usedActiveIds.push(amCleanserEntry.product.productId);

    amSteps.push(
      formatStep({
        stepId: 'am-cleanser-core',
        order: 1,
        timeOfDay: 'AM',
        category: 'Cleanser',
        stepName: 'Gentle Morning Cleansing',
        isCore: true,
        isOptional: false,
        whyRelevant: amCleanserEntry
          ? amCleanserEntry.explanation.reasons.join(' ')
          : `Foundational morning cleansing suited to ${context.effectiveSkinType} skin care.`,
        selectedEntry: amCleanserEntry,
        alternatives: pickAlternatives(amCleansers.ranked, amCleanserEntry),
        extraCautions: emptyCategoryCaution('Cleanser', amCleansers),
        budgetStatus,
      })
    );

    // Optional AM Serum/Essence ONLY when justified and plan complexity allows it.
    let amOrder = 2;
    const hasAmConcern = concernKeys.some((key) => AM_TARGET_CONCERNS.has(key));
    if (planComplexity === 'balanced' && includeOptionalActives && hasAmConcern) {
      const amSerums = await fetchCategoryPool('Serum', 'AM');
      const preferredAmSerum = amSerums.ranked.find((e) => !hasStrongActive(e.product)) ||
        (!context.isSensitive ? amSerums.ranked[0] : null);

      if (preferredAmSerum) {
        recommendedCategories.push('Serum');
        if (hasStrongActive(preferredAmSerum.product)) {
          usedActiveIds.push(preferredAmSerum.product.productId);
        }
        amSteps.push(
          formatStep({
            stepId: 'am-serum-optional',
            order: amOrder++,
            timeOfDay: 'AM',
            category: 'Serum',
            stepName: 'Optional Morning Serum',
            isCore: false,
            isOptional: true,
            whyRelevant: `Optional step included for ${concernKeys.filter((k) => AM_TARGET_CONCERNS.has(k)).join(', ')}. ${preferredAmSerum.explanation.reasons[0] || ''}`.trim(),
            selectedEntry: preferredAmSerum,
            alternatives: pickAlternatives(amSerums.ranked, preferredAmSerum),
            budgetStatus,
          })
        );
      }
    }

    amSteps.push(
      formatStep({
        stepId: 'am-moisturizer-core',
        order: amOrder++,
        timeOfDay: 'AM',
        category: 'Moisturizer',
        stepName: 'Morning Moisturizing',
        isCore: true,
        isOptional: false,
        whyRelevant: amMoisturizerEntry
          ? amMoisturizerEntry.explanation.reasons.join(' ')
          : `Supports daily hydration balance for ${context.effectiveSkinType} skin.`,
        selectedEntry: amMoisturizerEntry,
        alternatives: pickAlternatives(amMoisturizers.ranked, amMoisturizerEntry),
        extraCautions: emptyCategoryCaution('Moisturizer', amMoisturizers),
        budgetStatus,
      })
    );

    amSteps.push(
      formatStep({
        stepId: 'am-sunscreen-core',
        order: amOrder++,
        timeOfDay: 'AM',
        category: 'Sunscreen',
        stepName: 'Morning Sun Protection',
        isCore: true,
        isOptional: false,
        whyRelevant: amSunscreenEntry
          ? amSunscreenEntry.explanation.reasons.join(' ')
          : 'Daily morning sun protection supports overall skin comfort and even-looking tone.',
        selectedEntry: amSunscreenEntry,
        alternatives: pickAlternatives(amSunscreens.ranked, amSunscreenEntry),
        extraCautions: emptyCategoryCaution('Sunscreen', amSunscreens),
        budgetStatus,
      })
    );

    // PM Core + Optional Targeted Care (strictly avoid stacking multiple strong actives).
    let pmOrder = 1;
    pmSteps.push(
      formatStep({
        stepId: 'pm-cleanser-core',
        order: pmOrder++,
        timeOfDay: 'PM',
        category: 'Cleanser',
        stepName: 'Evening Cleansing',
        isCore: true,
        isOptional: false,
        whyRelevant: pmCleanserEntry
          ? pmCleanserEntry.explanation.reasons.join(' ')
          : 'Removes sunscreen, oil, and daily buildup before evening care.',
        selectedEntry: pmCleanserEntry,
        alternatives: pickAlternatives(pmCleansers.ranked, pmCleanserEntry),
        extraCautions: emptyCategoryCaution('Cleanser', pmCleansers),
        budgetStatus,
      })
    );

    const hasPmConcern = concernKeys.some((key) => PM_TARGET_CONCERNS.has(key));
    let pmStrongActiveAdded = usedActiveIds.length > 0;

    if (planComplexity === 'balanced' && includeOptionalActives && hasPmConcern) {
      const wantsTreatment = concernKeys.some((c) =>
        ['Acne & Breakouts', 'Uneven Texture', 'Pores', 'Signs of Aging'].includes(c)
      );
      const pmTargetCategory = wantsTreatment ? 'Treatment' : 'Essence';
      const pmPool = await fetchCategoryPool(pmTargetCategory, 'PM');
      const pmCandidate = pmPool.ranked.find((entry) => {
        if (pmStrongActiveAdded && hasStrongActive(entry.product)) return false;
        return true;
      });

      if (pmCandidate) {
        if (!recommendedCategories.includes(pmTargetCategory)) {
          recommendedCategories.push(pmTargetCategory);
        }
        if (hasStrongActive(pmCandidate.product)) {
          pmStrongActiveAdded = true;
          warnings.push(
            'Only one stronger active cosmetic step is included automatically to reduce the risk of irritation. Introduce it gradually.'
          );
        }
        pmSteps.push(
          formatStep({
            stepId: `pm-${pmTargetCategory.toLowerCase()}-optional`,
            order: pmOrder++,
            timeOfDay: 'PM',
            category: pmTargetCategory,
            stepName:
              pmTargetCategory === 'Treatment'
                ? 'Optional Targeted Evening Care'
                : 'Optional Evening Hydrating Layer',
            isCore: false,
            isOptional: true,
            whyRelevant: `Optional evening step for ${concernKeys.filter((k) => PM_TARGET_CONCERNS.has(k)).join(', ')}. ${pmCandidate.explanation.reasons[0] || ''}`.trim(),
            selectedEntry: pmCandidate,
            alternatives: pickAlternatives(pmPool.ranked, pmCandidate),
            extraCautions: hasStrongActive(pmCandidate.product)
              ? ['Avoid pairing with additional exfoliating acids or retinoids on the same evening.']
              : [],
            budgetStatus,
          })
        );
      } else if (pmStrongActiveAdded && pmPool.ranked.length > 0) {
        warnings.push(
          'Skipped adding a second strong active in the PM plan to keep the suggested routine simple and lower irritation risk.'
        );
      }
    }

    pmSteps.push(
      formatStep({
        stepId: 'pm-moisturizer-core',
        order: pmOrder++,
        timeOfDay: 'PM',
        category: 'Moisturizer',
        stepName: 'Evening Moisturizing',
        isCore: true,
        isOptional: false,
        whyRelevant: pmMoisturizerEntry
          ? pmMoisturizerEntry.explanation.reasons.join(' ')
          : `Supports overnight hydration comfort for ${context.effectiveSkinType} skin.`,
        selectedEntry: pmMoisturizerEntry,
        alternatives: pickAlternatives(pmMoisturizers.ranked, pmMoisturizerEntry),
        extraCautions: emptyCategoryCaution('Moisturizer', pmMoisturizers),
        budgetStatus,
      })
    );
  }

  const nextVersion = previousPlan ? Number(previousPlan.version || 1) + 1 : 1;
  const now = new Date();
  const history = Array.isArray(previousPlan?.history) ? [...previousPlan.history] : [];
  if (previousPlan) {
    history.unshift({
      version: previousPlan.version || 1,
      generatedAt: previousPlan.generatedAt || previousPlan.createdAt || now,
      savedAt: now,
      reason: 'regenerated',
      effectiveSkinType: previousPlan.profileSnapshot?.effectiveSkinType || 'Uncertain',
      effectiveConcerns: previousPlan.profileSnapshot?.effectiveConcerns || [],
      amStepCount: Array.isArray(previousPlan.amSteps) ? previousPlan.amSteps.length : 0,
      pmStepCount: Array.isArray(previousPlan.pmSteps) ? previousPlan.pmSteps.length : 0,
    });
  }

  return {
    version: nextVersion,
    status: 'draft',
    generatedAt: now.toISOString(),
    task06ContractVersion: TASK06_CONTRACT_VERSION,
    preferences: {
      planComplexity,
      includeOptionalActives,
      fragrancePreference: context.fragrancePreference,
      budgetRange: budgetStatus.requested,
      climatePreference: planPreferences.climatePreference || context.climate?.key || '',
      exclusions: context.exclusions,
    },
    profileSnapshot: buildProfileSnapshot(context, latestAssessment, skinProfile),
    suggestedFocus,
    recommendedCategories: [...new Set(recommendedCategories)],
    amSteps,
    pmSteps,
    seasonalGuidance,
    warnings: [...new Set(warnings)],
    conflicts: engineOutput.conflicts || [],
    dataNotices: engineOutput.dataNotices || [],
    educationalNotes: [
      'A suggested skincare plan is educational guidance—not a daily completion tracker or medical plan.',
      'Introduce one new product at a time and patch test before full-face application.',
      NON_DIAGNOSTIC_DISCLAIMER,
    ],
    history: history.slice(0, 10),
    beginnerEducation: BEGINNER_EDUCATION_MODULES,
    runtime: engineOutput.runtime,
  };
}

/**
 * Checks whether a user's SkinProfile or latest SkinAssessment changed after
 * their saved plan was generated, without modifying or deleting history.
 */
function computePlanOutdated(savedPlan, currentProfile, currentAssessment) {
  if (!savedPlan || !savedPlan.profileSnapshot) {
    return { isOutdated: false, reasons: [] };
  }
  const snap = savedPlan.profileSnapshot;
  const reasons = [];

  const currSkin = currentProfile?.skinType?.value || 'Uncertain';
  if (snap.effectiveSkinType && currSkin !== 'Uncertain' && currSkin !== snap.effectiveSkinType) {
    reasons.push(`Skin type updated from ${snap.effectiveSkinType} to ${currSkin}.`);
  }

  const currConcerns = Array.isArray(currentProfile?.concerns)
    ? [...new Set(currentProfile.concerns.map((c) => c.value).filter(Boolean))].sort()
    : [];
  const snapConcerns = Array.isArray(snap.effectiveConcerns)
    ? [...new Set(snap.effectiveConcerns)].sort()
    : [];
  if (currConcerns.join('|') !== snapConcerns.join('|') && currConcerns.length > 0) {
    reasons.push('Your saved skin concerns have changed since this plan was generated.');
  }

  const currAssessmentId = currentAssessment?._id
    ? String(currentAssessment._id)
    : currentAssessment?.id || null;
  if (currAssessmentId && currAssessmentId !== snap.latestAssessmentId) {
    reasons.push('A newer skin assessment is available since this plan was generated.');
  }

  return { isOutdated: reasons.length > 0, reasons };
}

/**
 * Verifies saved/added plan steps against the genuine catalog and active user
 * exclusions so invalid product IDs or excluded items cannot slip through.
 */
async function sanitizeAndVerifyPlanSteps(rawSteps, timeOfDay, contextOptions = {}) {
  if (!Array.isArray(rawSteps)) {
    return { valid: false, error: `${timeOfDay} steps must be an array` };
  }
  if (rawSteps.length > 10) {
    return { valid: false, error: `Maximum 10 ${timeOfDay} steps are supported to keep plans manageable` };
  }

  const sanitized = [];
  const warnings = [];
  let strongActiveCount = 0;

  for (let i = 0; i < rawSteps.length; i += 1) {
    const step = rawSteps[i];
    if (!step || typeof step !== 'object') {
      return { valid: false, error: `Invalid ${timeOfDay} step entry at index ${i}` };
    }
    const category = typeof step.category === 'string' ? step.category.trim() : '';
    if (!ALLOWED_STEP_CATEGORIES.includes(category)) {
      return {
        valid: false,
        error: `Step category "${category}" is invalid. Allowed: ${ALLOWED_STEP_CATEGORIES.join(', ')}`,
      };
    }
    const stepName = typeof step.stepName === 'string' ? step.stepName.trim().slice(0, 120) : '';
    if (!stepName) {
      return { valid: false, error: `stepName is required for ${timeOfDay} step ${i + 1}` };
    }

    let product = null;
    let evaluation = null;
    let selectedProductUnavailable = false;
    if (step.suggestedProductId) {
      const id = String(step.suggestedProductId).trim();
      product = await getProductById(id);
      if (!product) {
        selectedProductUnavailable = true;
        warnings.push(`Product "${id}" is no longer available in the catalog for step "${stepName}".`);
      } else {
        const explained = await explainSingleProduct(product, contextOptions);
        evaluation = explained?.evaluation || null;
        if (evaluation?.suitability === SUITABILITY_CATEGORIES.NOT_RECOMMENDED) {
          return {
            valid: false,
            error: `Product "${product.productName}" conflicts with your known preferences, skin type, or exclusions and cannot be saved in this step.`,
          };
        }
        if (hasStrongActive(product)) {
          strongActiveCount += 1;
        }
      }
    }

    const usageGuidance = buildUsageGuidance(category, product);
    sanitized.push({
      stepId:
        typeof step.stepId === 'string' && step.stepId.trim()
          ? step.stepId.trim().slice(0, 80)
          : makeStepId(timeOfDay, category),
      order: i + 1,
      timeOfDay,
      category,
      stepName,
      isCore: Boolean(step.isCore),
      isOptional: step.isCore ? false : step.isOptional !== false,
      isCustom: Boolean(step.isCustom),
      nonPersonalized: Boolean(step.nonPersonalized),
      purpose:
        typeof step.purpose === 'string' && step.purpose.trim()
          ? step.purpose.trim().slice(0, 400)
          : CATEGORY_PURPOSE[category] || '',
      whyRelevant:
        typeof step.whyRelevant === 'string' && step.whyRelevant.trim()
          ? step.whyRelevant.trim().slice(0, 500)
          : '',
      suggestedProductId: product ? product.productId : null,
      suggestedProductName: product ? product.productName : null,
      selectedProductUnavailable,
      selectedSuitability: evaluation ? evaluation.suitability : null,
      selectedKeyIngredients: product ? product.keyIngredients || [] : [],
      alternatives: Array.isArray(step.alternatives)
        ? step.alternatives
            .filter((alt) => alt && typeof alt.productId === 'string' && alt.productName)
            .slice(0, 3)
            .map((alt) => ({
              productId: alt.productId.trim().slice(0, 40),
              productName: String(alt.productName).trim().slice(0, 140),
              productType: String(alt.productType || '').trim().slice(0, 60),
              suitability: String(alt.suitability || '').trim().slice(0, 120),
              differenceNote: String(alt.differenceNote || '').trim().slice(0, 260),
              price: null,
              keyIngredients: Array.isArray(alt.keyIngredients) ? alt.keyIngredients.slice(0, 10) : [],
              unavailableFields: Array.isArray(alt.unavailableFields) ? alt.unavailableFields : [],
            }))
        : [],
      usageGuidance,
      cautions: Array.isArray(step.cautions)
        ? step.cautions.filter((c) => typeof c === 'string').slice(0, 6)
        : [],
      unavailableFields: product?.unavailableFields || ['brand', 'price', 'externalUrl', 'ingredientConcentrations'],
    });
  }

  if (strongActiveCount >= 2) {
    warnings.push(
      `Your ${timeOfDay} plan contains ${strongActiveCount} stronger active steps. Consider alternating nights or simplifying to reduce irritation risk.`
    );
  }

  return { valid: true, steps: sanitized, warnings };
}

/**
 * Checks saved plan references against current catalog entries on retrieval so
 * removed/missing products are handled gracefully instead of crashing.
 */
async function annotatePlanCatalogAvailability(planDoc) {
  if (!planDoc) return null;
  const raw = typeof planDoc.toObject === 'function' ? planDoc.toObject({ depopulate: true }) : planDoc;
  const annotate = async (steps) =>
    Promise.all(
      (Array.isArray(steps) ? steps : []).map(async (step) => {
        if (!step.suggestedProductId) return { ...step, selectedProductUnavailable: false };
        const found = await getProductById(step.suggestedProductId);
        return {
          ...step,
          selectedProductUnavailable: !found,
        };
      })
    );

  return {
    ...raw,
    id: String(raw._id || raw.id || ''),
    amSteps: await annotate(raw.amSteps),
    pmSteps: await annotate(raw.pmSteps),
  };
}

/**
 * Task 06 Integration Contract (`skincare-plan-to-routine-v1`).
 * Converts a saved suggested plan into a clean, trackable-routine draft payload
 * WITHOUT creating daily checklists, reminders, streaks, or calendar rows.
 */
function buildTask06RoutineDraft(savedPlan) {
  if (!savedPlan) return null;
  const raw = typeof savedPlan.toObject === 'function' ? savedPlan.toObject({ depopulate: true }) : savedPlan;
  const planId = String(raw._id || raw.id || '');

  const mapStep = (step) => ({
    sourcePlanId: planId,
    sourcePlanVersion: raw.version || 1,
    sourceStepId: step.stepId,
    timeOfDay: step.timeOfDay,
    order: step.order,
    category: step.category,
    stepTitle: step.stepName,
    isCore: Boolean(step.isCore),
    isOptional: Boolean(step.isOptional),
    productId: step.selectedProductUnavailable ? null : step.suggestedProductId || null,
    productName: step.selectedProductUnavailable ? null : step.suggestedProductName || null,
    usageNotes:
      step.usageGuidance?.manufacturerInstructions ||
      step.usageGuidance?.generalGuidance ||
      '',
    frequency: step.usageGuidance?.frequency || 'Follow product label directions.',
    precautions: Array.isArray(step.cautions) ? step.cautions : [],
    trackingEnabled: false,
  });

  return {
    contractVersion: TASK06_CONTRACT_VERSION,
    sourcePlanId: planId,
    sourcePlanVersion: raw.version || 1,
    generatedAt: raw.generatedAt || null,
    trackingCreated: false,
    note:
      'Integration contract preview for future Routine Management (Task 06). Daily completion checklists, calendars, streaks, and reminders are not created by Task 03B.',
    steps: [
      ...(Array.isArray(raw.amSteps) ? raw.amSteps.map(mapStep) : []),
      ...(Array.isArray(raw.pmSteps) ? raw.pmSteps.map(mapStep) : []),
    ],
  };
}

async function listCatalogOptionsForCategory(category) {
  if (!ALLOWED_STEP_CATEGORIES.includes(category)) return [];
  const catalog = await getCatalogProducts();
  return catalog.filter((p) => p.productType === category).slice(0, 10);
}

module.exports = {
  ALLOWED_STEP_CATEGORIES,
  CATEGORY_PURPOSE,
  TASK06_CONTRACT_VERSION,
  makeStepId,
  generateSkincarePlan,
  computePlanOutdated,
  sanitizeAndVerifyPlanSteps,
  annotatePlanCatalogAvailability,
  buildTask06RoutineDraft,
  listCatalogOptionsForCategory,
};
