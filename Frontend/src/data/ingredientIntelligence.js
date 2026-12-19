import products from './products.js';

export const INGREDIENT_GUIDE = [
  {
    id: 'niacinamide',
    name: 'Niacinamide',
    aliases: ['niacinamide', 'vitamin b3'],
    category: 'Barrier & Tone Multitasker',
    summary:
      'A water-soluble form of Vitamin B3 that supports ceramide synthesis, helps balance visible sebum, and improves the look of uneven tone and enlarged pores.',
    concerns: ['Acne & Breakouts', 'Oiliness', 'Pores', 'Dark Spots', 'Redness', 'Barrier Support'],
    usage: 'Can be used AM and/or PM after cleansing. Well-tolerated at 2%–5% for daily use; higher concentrations (10%) may tingle on sensitive skin.',
    safety: 'Generally well-tolerated across skin types. Introduce one product at a time and patch test if reactive.',
    pairsWellWith: ['Hyaluronic Acid', 'Ceramides', 'Salicylic Acid', 'Zinc'],
    avoidCombiningWith: [],
  },
  {
    id: 'salicylic-acid',
    name: 'Salicylic Acid',
    aliases: ['salicylic acid', 'bha'],
    category: 'Oil-Soluble Exfoliant (BHA)',
    summary:
      'A beta-hydroxy acid that penetrates oil-filled pores to help loosen dead skin cells and excess sebum, supporting clearer-looking pores and smoother texture.',
    concerns: ['Acne & Breakouts', 'Oiliness', 'Pores', 'Uneven Texture'],
    usage: 'Typically used 2–4 times per week in the PM (or as a short-contact cleanser). Follow with moisturizer and morning broad-spectrum SPF.',
    safety: 'Overuse can cause dryness or peeling. Avoid stacking with strong AHAs or retinoids in the same evening routine; consult a doctor if pregnant or nursing.',
    pairsWellWith: ['Niacinamide', 'Hyaluronic Acid', 'Ceramides'],
    avoidCombiningWith: ['Retinol', 'Glycolic Acid'],
  },
  {
    id: 'hyaluronic-acid',
    name: 'Hyaluronic Acid',
    aliases: ['hyaluronic acid', 'sodium hyaluronate'],
    category: 'Humectant',
    summary:
      'A moisture-binding humectant capable of drawing water into the upper layers of the skin, supporting plumpness and comfort without heaviness.',
    concerns: ['Dehydration', 'Dryness', 'Signs of Aging', 'Sensitivity', 'Dullness'],
    usage: 'Apply AM and/or PM onto slightly damp skin, then seal immediately with a moisturizer.',
    safety: 'Very low irritation risk. In very dry climates, always layer a moisturizer over it so moisture does not evaporate.',
    pairsWellWith: ['Ceramides', 'Niacinamide', 'Vitamin C', 'Salicylic Acid'],
    avoidCombiningWith: [],
  },
  {
    id: 'ceramides',
    name: 'Ceramides',
    aliases: ['ceramides', 'ceramide'],
    category: 'Barrier Lipids',
    summary:
      'Naturally occurring lipids that make up a major portion of the skin barrier, helping lock in hydration and shield against environmental dryness.',
    concerns: ['Barrier Support', 'Dryness', 'Sensitivity', 'Redness', 'Dehydration'],
    usage: 'Safe for daily AM and PM use, especially in moisturizers or soothing serums alongside cholesterol and fatty acids.',
    safety: 'Non-irritating and suitable for almost all skin types, including compromised or reactive skin.',
    pairsWellWith: ['Hyaluronic Acid', 'Niacinamide', 'Salicylic Acid', 'Retinol'],
    avoidCombiningWith: [],
  },
  {
    id: 'vitamin-c',
    name: 'Vitamin C',
    aliases: ['vitamin c', 'ascorbic acid', 'l-ascorbic', 'sodium ascorbyl', 'ethyl ascorbic'],
    category: 'Antioxidant & Brightener',
    summary:
      'An antioxidant that helps defend skin against daily oxidative stress from UV exposure while supporting brighter-looking skin and more even tone.',
    concerns: ['Dark Spots', 'Dullness', 'Signs of Aging'],
    usage: 'Best applied in the morning after cleansing and before moisturizer and broad-spectrum SPF 30+.',
    safety: 'Pure L-ascorbic acid at low pH can sting sensitive or compromised skin; gentler derivatives (SAP/MAP) are available. Keep tightly capped away from heat/light.',
    pairsWellWith: ['Hyaluronic Acid', 'Sunscreen', 'Vitamin E'],
    avoidCombiningWith: ['Benzoyl Peroxide', 'Salicylic Acid (same layer)'],
  },
];

export function getIngredientInfo(ingredientName) {
  if (!ingredientName || typeof ingredientName !== 'string') return null;
  const lower = ingredientName.toLowerCase();
  return (
    INGREDIENT_GUIDE.find(
      (item) =>
        item.name.toLowerCase() === lower ||
        item.aliases.some((alias) => lower.includes(alias))
    ) || null
  );
}

export function getProductsByIngredient(ingredientName, limit = 6) {
  const info = getIngredientInfo(ingredientName);
  const terms = info ? info.aliases : [String(ingredientName || '').toLowerCase()];
  return products
    .filter(
      (p) =>
        Array.isArray(p.key_ingredients) &&
        p.key_ingredients.some((ing) => terms.some((t) => ing.toLowerCase().includes(t)))
    )
    .slice(0, limit);
}

export function checkIngredientInteractions(selectedIngredients = []) {
  const lowerList = selectedIngredients.map((s) => String(s).toLowerCase());
  const warnings = [];

  const hasSalicylic = lowerList.some((s) => s.includes('salicylic') || s.includes('bha'));
  const hasRetinol = lowerList.some((s) => s.includes('retinol') || s.includes('retinoid'));
  const hasAha = lowerList.some((s) => s.includes('glycolic') || s.includes('lactic') || s.includes('aha'));
  const hasVitC = lowerList.some((s) => s.includes('vitamin c') || s.includes('ascorbic'));
  const hasBenzoyl = lowerList.some((s) => s.includes('benzoyl peroxide'));

  if (hasSalicylic && (hasRetinol || hasAha)) {
    warnings.push(
      'Alternating nights is recommended when using Salicylic Acid alongside Retinol or AHAs to reduce over-exfoliation and barrier irritation.'
    );
  }
  if (hasVitC && hasBenzoyl) {
    warnings.push(
      'Use Vitamin C in the morning and Benzoyl Peroxide in the evening so they do not oxidize or irritate skin together.'
    );
  }
  if (hasSalicylic || hasRetinol || hasAha) {
    warnings.push(
      'Active exfoliants and retinoids can increase sun sensitivity—pair with daily broad-spectrum SPF 30+.'
    );
  }

  return warnings;
}

export default INGREDIENT_GUIDE;
