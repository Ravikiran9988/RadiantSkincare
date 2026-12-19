const INGREDIENT_KNOWLEDGE = [
  {
    id: 'niacinamide',
    name: 'Niacinamide',
    aliases: ['niacinamide', 'vitamin b3'],
    cosmeticPurpose:
      'Water-soluble form of Vitamin B3 used in cosmetic formulas to help support the moisture barrier, soften the look of uneven tone, and manage visible oiliness and pores.',
    associatedCategories: ['Serum', 'Moisturizer', 'Cleanser', 'Essence', 'Treatment'],
    usageContext: 'Commonly used in AM and/or PM routines after cleansing. Product concentrations vary and are not listed in this catalog.',
    precautions: [
      'Generally well tolerated; patch test if your skin reacts easily to new products.',
      'Higher concentrations may cause brief tingling on reactive or compromised skin.',
    ],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'salicylic-acid',
    name: 'Salicylic Acid',
    aliases: ['salicylic acid', 'bha'],
    cosmeticPurpose:
      'Oil-soluble beta-hydroxy acid (BHA) used to gently exfoliate surface debris inside pores, supporting clearer-looking, smoother-feeling skin.',
    associatedCategories: ['Cleanser', 'Treatment', 'Serum', 'Body Care'],
    usageContext: 'Often introduced gradually in PM routines or short-contact cleansers. Pair with daily broad-spectrum sunscreen.',
    precautions: [
      'Overuse may cause dryness, tightness, or irritation.',
      'Introduce slowly and avoid layering multiple strong exfoliants or retinoids together.',
      'Verify concentration and usage guidance on the product label; consult a healthcare professional if pregnant or nursing.',
    ],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'hyaluronic-acid',
    name: 'Hyaluronic Acid',
    aliases: ['hyaluronic acid', 'sodium hyaluronate'],
    cosmeticPurpose:
      'Moisture-binding humectant that attracts water to the surface layers of skin for a hydrated, comfortable feel.',
    associatedCategories: ['Serum', 'Essence', 'Moisturizer', 'Cleanser', 'Eye Care'],
    usageContext: 'Commonly applied AM and/or PM on slightly damp skin and followed by a moisturizer to reduce surface water loss.',
    precautions: [
      'In very dry environments, follow with a moisturizer so moisture stays sealed in.',
      'Patch test when introducing a new formulation.',
    ],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'ceramides',
    name: 'Ceramides',
    aliases: ['ceramides', 'ceramide'],
    cosmeticPurpose:
      'Naturally occurring lipids commonly paired with cholesterol and fatty acids to support the skin moisture barrier and comfort dry or reactive skin.',
    associatedCategories: ['Moisturizer', 'Cleanser', 'Serum', 'Body Care', 'Eye Care'],
    usageContext: 'Suited for daily AM and PM routines, especially alongside dry air or active treatments.',
    precautions: ['Check full product labels for added fragrance or potential irritants if you have sensitive skin.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'vitamin-c',
    name: 'Vitamin C',
    aliases: ['vitamin c', 'l-ascorbic acid', 'ascorbic acid', 'sodium ascorbyl phosphate', 'ethyl ascorbic'],
    cosmeticPurpose:
      'Antioxidant used in cosmetic products to support brighter-looking skin, more even-looking tone, and daily environmental stress defense.',
    associatedCategories: ['Serum', 'Moisturizer', 'Eye Care'],
    usageContext: 'Often applied in the AM before moisturizer and broad-spectrum sunscreen.',
    precautions: [
      'Low-pH pure L-ascorbic acid formulas may sting sensitive skin; gentler derivatives exist.',
      'Store tightly capped away from heat and direct light according to product directions.',
      'Introduce separately from strong acids or benzoyl peroxide to limit irritation.',
    ],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'glycerin',
    name: 'Glycerin',
    aliases: ['glycerin'],
    cosmeticPurpose: 'Classic humectant that helps attract and retain surface hydration in cleansers, serums, and moisturizers.',
    associatedCategories: ['Cleanser', 'Serum', 'Essence', 'Moisturizer', 'Body Care'],
    usageContext: 'Found in daily AM and PM hydrating steps across skin types.',
    precautions: ['Generally well tolerated; evaluate the full product formula for other ingredients you avoid.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'panthenol',
    name: 'Panthenol',
    aliases: ['panthenol', 'provitamin b5', 'vitamin b5'],
    cosmeticPurpose: 'Soothing humectant (Provitamin B5) commonly used to hydrate and comfort dry or easily irritated skin.',
    associatedCategories: ['Cleanser', 'Essence', 'Serum', 'Moisturizer', 'Body Care'],
    usageContext: 'Used daily in AM and/or PM barrier-supporting routines.',
    precautions: ['Generally gentle; always patch test a complete product formula.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'squalane',
    name: 'Squalane',
    aliases: ['squalane'],
    cosmeticPurpose: 'Lightweight emollient lipid that helps soften skin and lock in moisture without a heavy residue.',
    associatedCategories: ['Moisturizer', 'Serum', 'Body Care', 'Eye Care'],
    usageContext: 'Used AM and/or PM to support barrier comfort after hydrating serums.',
    precautions: ['Richness varies by overall formulation; check label texture if you prefer oil-free finishes.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'centella-asiatica',
    name: 'Centella Asiatica',
    aliases: ['centella asiatica', 'madecassoside', 'cica'],
    cosmeticPurpose: 'Botanical soothing ingredient often used in calming formulas for redness-prone or sensitive-feeling skin.',
    associatedCategories: ['Serum', 'Essence', 'Moisturizer', 'Treatment'],
    usageContext: 'Commonly used daily in AM and/or PM calming routines.',
    precautions: ['Botanical extracts can occasionally trigger sensitivity in reactive individuals; patch test first.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'azelaic-acid',
    name: 'Azelaic Acid',
    aliases: ['azelaic acid'],
    cosmeticPurpose: 'Cosmetic multitasking acid commonly used for uneven-looking tone, visible redness appearance, and blemish-prone skin.',
    associatedCategories: ['Treatment', 'Serum'],
    usageContext: 'Introduce gradually in AM or PM and pair with daily broad-spectrum sunscreen.',
    precautions: [
      'Mild tingling or dryness can occur initially.',
      'Cosmetic concentrations differ from prescription products; RadiantSkincare does not recommend prescription strengths.',
    ],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'glycolic-acid',
    name: 'Glycolic Acid',
    aliases: ['glycolic acid'],
    cosmeticPurpose: 'Small-molecule alpha-hydroxy acid (AHA) used for surface exfoliation to support smoother-looking texture and brighter appearance.',
    associatedCategories: ['Treatment', 'Serum', 'Body Care'],
    usageContext: 'Typically used in PM routines 1–3 times per week. Always follow with daily broad-spectrum sunscreen.',
    precautions: [
      'Increases sun sensitivity; daily SPF is essential.',
      'May sting or over-exfoliate dry or sensitive skin; avoid stacking with retinoids or BHAs.',
    ],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'lactic-acid',
    name: 'Lactic Acid',
    aliases: ['lactic acid'],
    cosmeticPurpose: 'Larger-molecule AHA that exfoliates surface cells while offering humectant properties, often preferred when seeking a gentler AHA.',
    associatedCategories: ['Treatment', 'Serum', 'Body Care'],
    usageContext: 'Typically used in PM routines a few nights per week; pair with daily broad-spectrum sunscreen.',
    precautions: [
      'Can still increase sun sensitivity or cause irritation if overused.',
      'Patch test and avoid stacking with strong acids or retinoids on the same night.',
    ],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'mandelic-acid',
    name: 'Mandelic Acid',
    aliases: ['mandelic acid'],
    cosmeticPurpose: 'Larger-molecule AHA generally formulated for slower penetration to support smoother texture and uneven-looking tone appearance.',
    associatedCategories: ['Treatment', 'Serum'],
    usageContext: 'Used gradually in PM routines with daily broad-spectrum sunscreen the next morning.',
    precautions: [
      'Increases sun sensitivity and may irritate compromised skin.',
      'Avoid layering with multiple exfoliating actives.',
    ],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'pha',
    name: 'Gluconolactone (PHA)',
    aliases: ['gluconolactone', 'lactobionic acid', 'pha'],
    cosmeticPurpose: 'Polyhydroxy acid (PHA) offering gentler surface exfoliation paired with moisture-binding properties.',
    associatedCategories: ['Treatment', 'Essence', 'Serum'],
    usageContext: 'Often used as a milder exfoliating option alongside daily moisturizer and sunscreen.',
    precautions: ['Still an exfoliating acid—introduce gradually and use daily sunscreen.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'retinol',
    name: 'Retinol',
    aliases: ['retinol', 'retinaldehyde', 'retinoid'],
    cosmeticPurpose: 'Vitamin A derivative used in cosmetic care to support smoother-looking texture and soften the appearance of fine lines over time.',
    associatedCategories: ['Treatment', 'Serum', 'Eye Care'],
    usageContext: 'Used in PM routines only, starting 1–2 nights per week and paired with daily broad-spectrum sunscreen.',
    precautions: [
      'Frequently causes dryness, flaking, or irritation when introduced quickly.',
      'Avoid combining with strong exfoliating acids in the same evening.',
      'Do not use without consulting a healthcare professional if pregnant or nursing.',
    ],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'bakuchiol',
    name: 'Bakuchiol',
    aliases: ['bakuchiol'],
    cosmeticPurpose: 'Plant-derived cosmetic ingredient commonly used in gentle routines targeting the look of fine lines and uneven tone.',
    associatedCategories: ['Serum', 'Moisturizer', 'Treatment'],
    usageContext: 'Used in AM or PM routines according to product directions; pair with daily sunscreen.',
    precautions: ['Generally gentler than retinol, though patch testing is still recommended.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'peptides',
    name: 'Peptides',
    aliases: ['peptide complex', 'peptides', 'matrixyl', 'copper peptides'],
    cosmeticPurpose: 'Short chains of amino acids used in hydrating and anti-aging cosmetic formulas to support the look of plump, resilient skin.',
    associatedCategories: ['Serum', 'Moisturizer', 'Eye Care'],
    usageContext: 'Commonly used AM and/or PM alongside humectants and barrier moisturizers.',
    precautions: ['Some peptide types (e.g. copper peptides) may be sensitive to layering with strong direct acids; follow label guidance.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'alpha-arbutin',
    name: 'Alpha Arbutin',
    aliases: ['alpha arbutin'],
    cosmeticPurpose: 'Cosmetic brightening ingredient commonly included in serums targeting uneven-looking skin tone and dark spot appearance.',
    associatedCategories: ['Serum', 'Treatment'],
    usageContext: 'Used AM and/or PM alongside daily broad-spectrum sunscreen.',
    precautions: ['Patch test before full-face use and maintain consistent sun protection.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'tranexamic-acid',
    name: 'Tranexamic Acid',
    aliases: ['tranexamic acid'],
    cosmeticPurpose: 'Cosmetic ingredient used to support more even-looking skin tone and reduce the visible look of discoloration.',
    associatedCategories: ['Serum', 'Treatment'],
    usageContext: 'Used AM and/or PM alongside daily broad-spectrum sunscreen.',
    precautions: ['Introduce gradually and verify full formulation instructions.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'licorice-root',
    name: 'Licorice Root Extract',
    aliases: ['licorice root extract', 'licorice'],
    cosmeticPurpose: 'Botanical extract used to help soothe skin and support brighter, more even-looking tone.',
    associatedCategories: ['Serum', 'Essence', 'Treatment'],
    usageContext: 'Used AM and/or PM depending on the overall product formulation.',
    precautions: ['Patch test if sensitive to botanical extracts.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'colloidal-oatmeal',
    name: 'Colloidal Oatmeal & Oat Extract',
    aliases: ['colloidal oatmeal', 'oat extract'],
    cosmeticPurpose: 'Comforting ingredient commonly used in gentle formulas to soothe dry, tight, or redness-prone skin.',
    associatedCategories: ['Moisturizer', 'Cleanser', 'Body Care'],
    usageContext: 'Used daily AM and/or PM as part of gentle, barrier-focused routines.',
    precautions: ['Check label if you have known oat sensitivities.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'allantoin',
    name: 'Allantoin',
    aliases: ['allantoin'],
    cosmeticPurpose: 'Gentle conditioning and soothing ingredient frequently paired with humectants for reactive or dry skin.',
    associatedCategories: ['Moisturizer', 'Essence', 'Serum', 'Cleanser'],
    usageContext: 'Commonly used daily in AM and PM routines.',
    precautions: ['Well tolerated overall; check complete product labels.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'aloe-vera',
    name: 'Aloe Vera',
    aliases: ['aloe vera'],
    cosmeticPurpose: 'Hydrating botanical extract used for lightweight cooling comfort in gels, essences, and serums.',
    associatedCategories: ['Essence', 'Serum', 'Moisturizer', 'Body Care'],
    usageContext: 'Commonly used AM and/or PM in lightweight hydrating steps.',
    precautions: ['Rare sensitivities to aloe can occur; patch test first.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'zinc',
    name: 'Zinc PCA',
    aliases: ['zinc pca', 'zinc'],
    cosmeticPurpose: 'Conditioning mineral complex used in formulas targeting excess shine and blemish-prone appearance.',
    associatedCategories: ['Serum', 'Moisturizer', 'Cleanser', 'Sunscreen'],
    usageContext: 'Commonly paired with niacinamide in AM and/or PM lightweight routines.',
    precautions: ['Note: Zinc Oxide serves a distinct role as a mineral UV filter in sunscreens.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'benzoyl-peroxide',
    name: 'Benzoyl Peroxide',
    aliases: ['benzoyl peroxide'],
    cosmeticPurpose: 'Targeted blemish-care active commonly found in washes and spot treatments for acne-prone routines.',
    associatedCategories: ['Treatment', 'Cleanser'],
    usageContext: 'Use carefully according to product directions; follow with moisturizer and daily sunscreen.',
    precautions: [
      'Can cause significant dryness, peeling, or irritation—especially on sensitive skin.',
      'May bleach colored towels, pillowcases, and clothing.',
      'Avoid layering directly with pure Vitamin C or retinoids in the same routine step.',
    ],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'tea-tree',
    name: 'Tea Tree Extract',
    aliases: ['tea tree extract', 'tea tree'],
    cosmeticPurpose: 'Botanical ingredient commonly included in cleansers and treatments aimed at oily or blemish-prone skin.',
    associatedCategories: ['Cleanser', 'Treatment'],
    usageContext: 'Used as part of targeted oily-skin routines per product instructions.',
    precautions: ['Botanical oils/extracts can trigger irritation or contact sensitivity in some users; patch test first.'],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'shea-butter',
    name: 'Shea Butter',
    aliases: ['shea butter'],
    cosmeticPurpose: 'Rich emollient butter used to soften dry skin and help seal in surface moisture.',
    associatedCategories: ['Moisturizer', 'Body Care', 'Lip Care'],
    usageContext: 'Frequently used in richer PM creams or body care formulas.',
    precautions: ['Richer textures may feel heavy for very oily skin types depending on formulation.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'cholesterol-fatty-acids',
    name: 'Cholesterol & Fatty Acids',
    aliases: ['cholesterol', 'fatty acids'],
    cosmeticPurpose: 'Barrier-supporting lipids often formulated alongside ceramides to support dry or stressed skin comfort.',
    associatedCategories: ['Moisturizer', 'Body Care'],
    usageContext: 'Commonly used daily in AM and PM moisturizers.',
    precautions: ['Check overall texture and full label if you avoid heavy emollients.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'green-tea',
    name: 'Green Tea Extract',
    aliases: ['green tea extract', 'egcg'],
    cosmeticPurpose: 'Antioxidant botanical extract used to soothe skin and complement daily environmental defense.',
    associatedCategories: ['Serum', 'Essence', 'Cleanser', 'Moisturizer'],
    usageContext: 'Commonly used AM and/or PM in lightweight calming or oily-skin routines.',
    precautions: ['Patch test if reactive to botanical extracts.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'kaolin',
    name: 'Kaolin Clay',
    aliases: ['kaolin clay', 'kaolin'],
    cosmeticPurpose: 'Gentle absorbent clay used in masks and cleansers to help lift excess surface oil.',
    associatedCategories: ['Treatment', 'Cleanser'],
    usageContext: 'Typically used occasionally (e.g., 1–2 times weekly in masks) followed by hydration.',
    precautions: ['Allowing clay masks to dry completely tight can increase dryness on dry or sensitive skin.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'urea',
    name: 'Urea',
    aliases: ['urea'],
    cosmeticPurpose: 'Humectant and smoothing ingredient used in moisturizers and body lotions for rough or very dry skin.',
    associatedCategories: ['Moisturizer', 'Body Care'],
    usageContext: 'Used per product label; higher concentrations are generally formulated for rough body areas rather than sensitive facial skin.',
    precautions: ['Higher percentages may tingle on cracked or irritated skin.'],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'beta-glucan',
    name: 'Beta-Glucan',
    aliases: ['beta-glucan'],
    cosmeticPurpose: 'Hydrating and soothing polysaccharide used to support moisture comfort and barrier appearance.',
    associatedCategories: ['Serum', 'Essence', 'Moisturizer'],
    usageContext: 'Used AM and/or PM under moisturizer.',
    precautions: ['Generally gentle; always verify the complete product label.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
  {
    id: 'sulfur',
    name: 'Sulfur',
    aliases: ['sulfur'],
    cosmeticPurpose: 'Targeted cosmetic active occasionally used in masks or spot treatments for oily and blemish-prone skin.',
    associatedCategories: ['Treatment'],
    usageContext: 'Used as directed in short-contact masks or spot treatments.',
    precautions: ['May cause dryness or mild odor; avoid combining aggressively with multiple drying actives.'],
    requiresCautionForSensitive: true,
    isExfoliatingOrStrongActive: true,
  },
  {
    id: 'mineral-uv-filters',
    name: 'Mineral UV Filters (Zinc Oxide / Titanium Dioxide)',
    aliases: ['zinc oxide', 'titanium dioxide'],
    cosmeticPurpose: 'Mineral sunscreen filters used to provide broad-spectrum UV protection.',
    associatedCategories: ['Sunscreen'],
    usageContext: 'Final step of AM routine; reapply according to label directions during sun exposure.',
    precautions: ['May leave a visible cast on deeper skin tones depending on tint and formulation.'],
    requiresCautionForSensitive: false,
    isExfoliatingOrStrongActive: false,
  },
];

const INGREDIENT_BY_ID = new Map(INGREDIENT_KNOWLEDGE.map((item) => [item.id, item]));

const INGREDIENT_SOURCE_NOTE =
  'Ingredient-level notes are general cosmetic references only. Presence of an ingredient does not guarantee a specific result and does not indicate its concentration.';

function normalizeToken(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getIngredientById(id) {
  return INGREDIENT_BY_ID.get(id) || null;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholeTerm(haystack, needle) {
  if (!haystack || !needle) return false;
  const regex = new RegExp(`(?:^|\\s)${escapeRegex(needle)}(?:$|\\s)`);
  return regex.test(haystack);
}

function findIngredientEntry(rawIngredient) {
  const normalized = normalizeToken(rawIngredient);
  if (!normalized) return null;

  // Prefer exact canonical name match first.
  for (const entry of INGREDIENT_KNOWLEDGE) {
    if (normalizeToken(entry.name) === normalized) return entry;
  }

  // Then check aliases longest-first using whole-term boundaries so "pha" never matches "alpha arbutin".
  const aliasPairs = [];
  for (const entry of INGREDIENT_KNOWLEDGE) {
    for (const alias of entry.aliases) {
      aliasPairs.push({ entry, aliasNorm: normalizeToken(alias) });
    }
  }
  aliasPairs.sort((a, b) => b.aliasNorm.length - a.aliasNorm.length);

  for (const { entry, aliasNorm } of aliasPairs) {
    if (!aliasNorm) continue;
    if (containsWholeTerm(normalized, aliasNorm)) {
      if (entry.id === 'zinc' && normalized.includes('zinc oxide')) continue;
      return entry;
    }
  }
  return null;
}

function matchesIngredientTerm(productIngredient, targetTerm) {
  const prodNorm = normalizeToken(productIngredient);
  const termNorm = normalizeToken(targetTerm);
  if (!prodNorm || !termNorm) return false;

  if (termNorm === 'zinc' && prodNorm.includes('zinc oxide')) return false;
  if (containsWholeTerm(prodNorm, termNorm)) return true;

  // Allow alias-based equivalence only when target maps to a known verified entry
  const targetEntry = findIngredientEntry(targetTerm);
  if (targetEntry) {
    const prodEntry = findIngredientEntry(productIngredient);
    if (prodEntry && prodEntry.id === targetEntry.id) return true;
  }
  return false;
}

function getIngredientContextForProduct(keyIngredients = []) {
  const matched = [];
  const seen = new Set();
  const precautions = [];
  let hasSensitiveCautionActive = false;
  let hasExfoliatingOrStrongActive = false;

  for (const raw of Array.isArray(keyIngredients) ? keyIngredients : []) {
    const entry = findIngredientEntry(raw);
    if (!entry || seen.has(entry.id)) continue;
    seen.add(entry.id);
    matched.push({
      id: entry.id,
      name: entry.name,
      catalogLabel: raw,
      cosmeticPurpose: entry.cosmeticPurpose,
      usageContext: entry.usageContext,
      requiresCautionForSensitive: entry.requiresCautionForSensitive,
      isExfoliatingOrStrongActive: entry.isExfoliatingOrStrongActive,
      sourceNote: INGREDIENT_SOURCE_NOTE,
    });
    if (entry.requiresCautionForSensitive) hasSensitiveCautionActive = true;
    if (entry.isExfoliatingOrStrongActive) hasExfoliatingOrStrongActive = true;
    for (const p of entry.precautions) {
      if (!precautions.includes(p)) precautions.push(p);
    }
  }

  return {
    matchedIngredients: matched,
    precautions,
    hasSensitiveCautionActive,
    hasExfoliatingOrStrongActive,
    sourceNote: INGREDIENT_SOURCE_NOTE,
  };
}

module.exports = {
  INGREDIENT_KNOWLEDGE,
  INGREDIENT_SOURCE_NOTE,
  normalizeToken,
  getIngredientById,
  findIngredientEntry,
  matchesIngredientTerm,
  getIngredientContextForProduct,
};
