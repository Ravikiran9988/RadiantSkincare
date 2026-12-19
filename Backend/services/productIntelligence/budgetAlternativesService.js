const { evaluateProductCompatibility, PRODUCT_SUITABILITY_LABELS } = require('./productCompatibilityService');

/**
 * Finds category- and formulation-level alternatives using genuine catalog items.
 * Never fabricates prices, discounts, cheaper labels, or purchase links.
 */
function findBudgetAlternatives(targetProduct, catalog = [], contextSources = null, limit = 6) {
  if (!targetProduct) {
    return { valid: false, error: 'Target product not found.' };
  }

  const targetPriceValid =
    typeof targetProduct.price === 'number' &&
    Number.isFinite(targetProduct.price) &&
    Boolean(targetProduct.currency);

  const candidates = catalog.filter(
    (p) =>
      p.productId !== targetProduct.productId &&
      p.domain === targetProduct.domain &&
      p.category === targetProduct.category
  );

  const targetConcerns = new Set(targetProduct.concerns || []);
  const targetIngs = new Set((targetProduct.keyIngredients || []).map((i) => i.toLowerCase()));

  const evaluated = candidates
    .map((candidate) => {
      const sharedConcerns = (candidate.concerns || []).filter((c) => targetConcerns.has(c));
      const sharedIngredients = (candidate.keyIngredients || []).filter((i) =>
        targetIngs.has(i.toLowerCase())
      );
      const uniqueIngredients = (candidate.keyIngredients || []).filter(
        (i) => !targetIngs.has(i.toLowerCase())
      );

      const profileSuitability = contextSources
        ? evaluateProductCompatibility(candidate, contextSources)
        : null;

      if (profileSuitability?.suitability === PRODUCT_SUITABILITY_LABELS.NOT_RECOMMENDED) {
        return null;
      }

      let priceRelation = 'price_unavailable';
      let priceDifference = null;
      if (
        targetPriceValid &&
        typeof candidate.price === 'number' &&
        candidate.currency === targetProduct.currency
      ) {
        priceDifference = Math.round((candidate.price - targetProduct.price) * 100) / 100;
        if (priceDifference < 0) priceRelation = 'lower_verified_price';
        else if (priceDifference === 0) priceRelation = 'same_verified_price';
        else priceRelation = 'higher_verified_price';
      } else if (targetPriceValid && candidate.currency && candidate.currency !== targetProduct.currency) {
        priceRelation = 'different_currency';
      }

      const differenceNotes = [];
      if (sharedConcerns.length > 0) {
        differenceNotes.push(`Shared concern focus: ${sharedConcerns.join(', ')}`);
      }
      if (sharedIngredients.length > 0) {
        differenceNotes.push(`Overlapping listed ingredient(s): ${sharedIngredients.join(', ')} (not a guarantee of equivalence)`);
      }
      if (uniqueIngredients.length > 0) {
        differenceNotes.push(`Different key ingredient(s): ${uniqueIngredients.slice(0, 3).join(', ')}`);
      }
      if (priceRelation === 'lower_verified_price') {
        differenceNotes.push(`Lower verified price by ${Math.abs(priceDifference)} ${candidate.currency}`);
      } else if (priceRelation === 'price_unavailable') {
        differenceNotes.push('Verified price unavailable—formulation/category alternative only.');
      }

      return {
        productId: candidate.productId,
        productName: candidate.productName,
        brand: candidate.brand ?? null,
        category: candidate.category,
        domain: candidate.domain,
        verificationStatus: candidate.verificationStatus,
        price:
          typeof candidate.price === 'number' && candidate.currency
            ? { amount: candidate.price, currency: candidate.currency }
            : null,
        priceRelation,
        priceDifference,
        sharedConcerns,
        sharedIngredients,
        uniqueIngredients,
        profileSuitability,
        differenceSummary: differenceNotes.join(' · ') || 'Alternative reference within the same category.',
        relevanceRank: sharedConcerns.length * 2 + sharedIngredients.length,
        _rankPrice: priceRelation === 'lower_verified_price' ? 1 : 0,
      };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (b._rankPrice !== a._rankPrice) return b._rankPrice - a._rankPrice;
      if (b.relevanceRank !== a.relevanceRank) return b.relevanceRank - a.relevanceRank;
      return String(a.productId).localeCompare(String(b.productId));
    })
    .slice(0, limit)
    .map(({ _rankPrice, relevanceRank, ...rest }) => rest);

  const pricingComparisonAvailable = evaluated.some(
    (item) => item.priceRelation === 'lower_verified_price' || item.priceRelation === 'same_verified_price' || item.priceRelation === 'higher_verified_price'
  );

  return {
    valid: true,
    targetProduct: {
      productId: targetProduct.productId,
      productName: targetProduct.productName,
      category: targetProduct.category,
      domain: targetProduct.domain,
      price:
        targetPriceValid
          ? { amount: targetProduct.price, currency: targetProduct.currency }
          : null,
    },
    pricingComparisonAvailable,
    notices: [
      pricingComparisonAvailable
        ? 'Verified prices are compared strictly within matching currencies.'
        : 'Verified price data is unavailable for this comparison, so alternatives are grouped by category, purpose, and listed ingredient roles rather than monetary price.',
      'Sharing one ingredient does not make two finished products equivalent.',
      'RadiantSkincare does not sell products or fabricate discounts, ratings, or purchase links.',
    ],
    alternatives: evaluated,
  };
}

module.exports = {
  findBudgetAlternatives,
};
