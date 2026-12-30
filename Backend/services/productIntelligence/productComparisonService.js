const { evaluateProductCompatibility } = require('./productCompatibilityService');

/**
 * Compares 2–4 products side-by-side without fabricating an "overall winner",
 * treating missing fields as zero, or comparing incompatible currencies/units.
 */
function compareProducts(products = [], contextSources = null) {
  if (!Array.isArray(products) || products.length < 2 || products.length > 4) {
    return { valid: false, error: 'Select between 2 and 4 products to compare.' };
  }

  const domains = [...new Set(products.map((p) => p.domain))];
  const categories = [...new Set(products.map((p) => p.category))];
  const warnings = [];

  if (domains.length > 1) {
    warnings.push('Comparing products across different domains (skincare and haircare)—differences reflect distinct purposes.');
  }
  if (categories.length > 1) {
    warnings.push(`Comparing different categories (${categories.join(', ')}) rather than like-for-like formulations.`);
  }

  // Determine whether verified prices can be compared fairly.
  const pricedItems = products.filter(
    (p) => typeof p.price === 'number' && Number.isFinite(p.price) && typeof p.currency === 'string' && p.currency
  );
  const currencies = [...new Set(pricedItems.map((p) => p.currency))];
  const sizeUnits = [...new Set(pricedItems.map((p) => p.sizeUnit).filter(Boolean))];
  let priceComparison = {
    comparable: false,
    reason: 'Verified prices are unavailable for the selected items. Missing prices are never treated as zero.',
    currencies,
  };

  if (pricedItems.length === products.length && currencies.length === 1) {
    priceComparison = {
      comparable: true,
      currency: currencies[0],
      perUnitComparable:
        pricedItems.every((p) => typeof p.sizeValue === 'number' && p.sizeValue > 0 && p.sizeUnit) &&
        sizeUnits.length === 1,
      sizeUnit: sizeUnits.length === 1 ? sizeUnits[0] : null,
      reason: 'All selected products share verified pricing in the same currency.',
    };
  } else if (pricedItems.length > 0 && currencies.length > 1) {
    priceComparison = {
      comparable: false,
      reason: `Cannot directly compare prices across different currencies (${currencies.join(', ')}).`,
      currencies,
    };
  }

  const items = products.map((product) => {
    const profileSuitability = contextSources
      ? evaluateProductCompatibility(product, contextSources)
      : null;

    const unitPrice =
      priceComparison.perUnitComparable && product.sizeValue > 0
        ? Math.round((product.price / product.sizeValue) * 100) / 100
        : null;

    return {
      productId: product.productId,
      productName: product.productName,
      domain: product.domain,
      category: product.category,
      subcategory: product.subcategory || product.category,
      formulationType: product.formulationType || 'Formulation reference',
      texture: product.texture || 'Unspecified',
      isEverydayEssential: Boolean(product.isEverydayEssential),
      verificationStatus: product.verificationStatus,
      isPurchasable: Boolean(product.isPurchasable),
      brand: product.brand ?? null,
      intendedUse: product.intendedPurpose || product.description || null,
      description: product.description || null,
      suitabilityTags:
        product.domain === 'haircare'
          ? {
              hairTypes: product.hairTypes || [],
              porosities: product.porosities || [],
              scalpTypes: product.scalpTypes || [],
            }
          : {
              skinTypes: product.skinTypes || [],
            },
      concerns: product.concerns || [],
      keyIngredients: product.keyIngredients || [],
      ingredientDataQuality: product.ingredientDataQuality,
      usageInstructions: product.usageInstructions ?? null,
      usageFrequency: product.usageFrequency ?? null,
      routineTiming: product.routineTiming ?? null,
      precautions: product.precautions ?? null,
      patchTestGuidance: product.patchTestGuidance ?? null,
      limitations: Array.isArray(product.limitations) ? product.limitations : [],
      size:
        typeof product.sizeValue === 'number' && product.sizeUnit
          ? `${product.sizeValue} ${product.sizeUnit}`
          : null,
      price:
        typeof product.price === 'number' && product.currency
          ? { amount: product.price, currency: product.currency, unitPrice }
          : null,
      claims: {
        fragranceFree: product.claims?.fragranceFree?.value ?? null,
        nonComedogenic: product.claims?.nonComedogenic?.value ?? null,
        hypoallergenic: product.claims?.hypoallergenic?.value ?? null,
      },
      profileSuitability,
      missingFields: product.unavailableFields || [],
    };
  });

  // Compute meaningful factual differences without crowning a fake "winner".
  const allIngredients = items.map((i) => new Set(i.keyIngredients.map((k) => k.toLowerCase())));
  const sharedIngredients = items[0].keyIngredients.filter((ing) =>
    allIngredients.every((set) => set.has(ing.toLowerCase()))
  );
  const differences = [];
  if (categories.length > 1) differences.push(`Categories differ: ${categories.join(' vs ')}.`);
  const uniqueCounts = items.map((i) => i.keyIngredients.filter((ing) => !sharedIngredients.some((s) => s.toLowerCase() === ing.toLowerCase())).length);
  if (uniqueCounts.some((c) => c > 0)) {
    differences.push('Products feature distinct key ingredient mixes—review individual lists and precautions.');
  }
  if (!priceComparison.comparable) {
    differences.push(priceComparison.reason);
  }

  return {
    valid: true,
    likeForLike: domains.length === 1 && categories.length === 1,
    warnings,
    priceComparison,
    sharedIngredients,
    differences,
    overallWinner: null,
    winnerNote: 'RadiantSkincare highlights factual differences and profile compatibility rather than picking a universal winner or relying on fake ratings.',
    items,
  };
}

module.exports = {
  compareProducts,
};
