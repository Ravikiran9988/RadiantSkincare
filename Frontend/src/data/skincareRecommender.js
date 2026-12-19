import products, { SKIN_TYPES, SKIN_CONCERNS } from './products.js';

const CONCERN_INGREDIENT_MAP = {
  'Acne & Breakouts': ['Salicylic Acid', 'Niacinamide', 'Benzoyl Peroxide', 'Azelaic Acid', 'Tea Tree', 'Zinc'],
  Dryness: ['Ceramides', 'Squalane', 'Shea Butter', 'Hyaluronic Acid', 'Glycerin', 'Panthenol'],
  Dehydration: ['Hyaluronic Acid', 'Sodium Hyaluronate', 'Glycerin', 'Panthenol', 'Aloe Vera', 'Beta-Glucan'],
  Oiliness: ['Niacinamide', 'Salicylic Acid', 'Kaolin', 'Zinc', 'Green Tea'],
  Redness: ['Centella Asiatica', 'Azelaic Acid', 'Niacinamide', 'Panthenol', 'Oat', 'Allantoin'],
  'Dark Spots': ['Vitamin C', 'Niacinamide', 'Alpha Arbutin', 'Tranexamic Acid', 'Azelaic Acid', 'Licorice'],
  'Uneven Texture': ['Glycolic Acid', 'Lactic Acid', 'Salicylic Acid', 'Mandelic Acid', 'Retinol', 'PHA'],
  Sensitivity: ['Ceramides', 'Panthenol', 'Centella Asiatica', 'Allantoin', 'Oat', 'Squalane'],
  'Signs of Aging': ['Retinol', 'Peptides', 'Vitamin C', 'Bakuchiol', 'Hyaluronic Acid', 'CoQ10'],
  Dullness: ['Vitamin C', 'Niacinamide', 'Lactic Acid', 'Glycolic Acid', 'Licorice'],
  Pores: ['Niacinamide', 'Salicylic Acid', 'Clay', 'Retinol', 'BHA'],
  'Barrier Support': ['Ceramides', 'Cholesterol', 'Fatty Acids', 'Panthenol', 'Squalane', 'Centella Asiatica'],
};

const CONCERN_ALIASES = {
  acne: 'Acne & Breakouts',
  breakouts: 'Acne & Breakouts',
  rosacea: 'Redness',
  redness: 'Redness',
  dry: 'Dryness',
  dryness: 'Dryness',
  dehydration: 'Dehydration',
  oiliness: 'Oiliness',
  oily: 'Oiliness',
  'dark spots': 'Dark Spots',
  pigmentation: 'Dark Spots',
  melasma: 'Dark Spots',
  'uneven texture': 'Uneven Texture',
  texture: 'Uneven Texture',
  sensitivity: 'Sensitivity',
  sensitive: 'Sensitivity',
  'signs of aging': 'Signs of Aging',
  aging: 'Signs of Aging',
  wrinkles: 'Signs of Aging',
  dullness: 'Dullness',
  pores: 'Pores',
  'visible pores': 'Pores',
  'barrier support': 'Barrier Support',
  barrier: 'Barrier Support',
};

export function normalizeSkinType(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (!trimmed || trimmed === 'Not Sure') return '';
  const matched = SKIN_TYPES.find((s) => s.toLowerCase() === trimmed.toLowerCase());
  return matched && matched !== 'Not Sure' ? matched : '';
}

export function normalizeConcern(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (!trimmed || trimmed === 'Not Sure') return '';
  const exact = SKIN_CONCERNS.find((c) => c.toLowerCase() === trimmed.toLowerCase());
  if (exact && exact !== 'Not Sure') return exact;

  const lower = trimmed.toLowerCase();
  for (const [alias, canonical] of Object.entries(CONCERN_ALIASES)) {
    if (lower.includes(alias)) return canonical;
  }
  return '';
}

export function normalizeProductType(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (
    !trimmed ||
    trimmed === 'Any Product' ||
    trimmed === 'All Products' ||
    trimmed === 'Complete Routine'
  ) {
    return '';
  }
  return trimmed;
}

export function getScoreLabel(score) {
  if (score >= 80) return { label: 'Highly Relevant', color: '#6B46C1' };
  if (score >= 60) return { label: 'Good Match', color: '#EC4899' };
  return { label: 'Also Consider', color: '#64748B' };
}

/**
 * Scores and ranks non-branded skincare products deterministically.
 * - Supports concern-only, skinType-only, and combined queries.
 * - Hard-filters explicit productType selections when provided.
 */
export function getRecommendations(concernInput, skinTypeInput, productTypeInput = 'Any Product', limit = 6) {
  const concern = normalizeConcern(concernInput);
  const skinType = normalizeSkinType(skinTypeInput);
  const productType = normalizeProductType(productTypeInput);

  if (!concern && !skinType) {
    return [];
  }

  const candidatePool = productType
    ? products.filter((p) => p.product_type === productType)
    : products;

  const targetIngredients = CONCERN_INGREDIENT_MAP[concern] || [];

  const scored = candidatePool
    .map((product) => {
      let score = 0;

      if (concern && product.concerns.includes(concern)) {
        score += 40;
      }

      if (skinType && product.skin_types.includes(skinType)) {
        score += 30;
      } else if (!skinType && concern && product.concerns.includes(concern)) {
        score += 15;
      }

      if (productType && product.product_type === productType) {
        score += 15;
      } else if (!productType) {
        score += 5;
      }

      if (targetIngredients.length > 0 && Array.isArray(product.key_ingredients)) {
        const hasTargetIngredient = product.key_ingredients.some((ing) =>
          targetIngredients.some((t) => ing.toLowerCase().includes(t.toLowerCase()))
        );
        if (hasTargetIngredient) {
          score += 10;
        }
      }

      // If user only picked skinType (no concern), boost balanced essentials so matches stay >= 50
      if (!concern && skinType && product.skin_types.includes(skinType)) {
        score += 20;
      }

      const routine = product.routine || '';
      if (
        (!concern) ||
        (['Signs of Aging', 'Dark Spots', 'Dullness'].includes(concern) && routine.includes('AM')) ||
        (['Acne & Breakouts', 'Uneven Texture'].includes(concern) && routine.includes('PM'))
      ) {
        score += 5;
      }

      score = Math.min(100, score);
      return {
        product,
        score,
        scoreMeta: getScoreLabel(score),
      };
    })
    .filter((entry) => entry.score >= 50)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit);
}

export default getRecommendations;
