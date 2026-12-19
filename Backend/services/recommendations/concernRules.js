const CONCERN_RULES = {
  Oiliness: {
    key: 'Oiliness',
    displayName: 'Oiliness',
    aliases: ['oiliness', 'oily', 'excess oil', 'shiny skin', 'shine'],
    description:
      'Refers to excess visible surface shine or a greasy feel, often noticed across the forehead, nose, and chin.',
    careGuidance: [
      'Cleanse gently morning and evening—over-washing can leave skin uncomfortable.',
      'Use lightweight hydration rather than skipping moisturizer completely.',
      'Consider gentle oil-balancing care alongside daily broad-spectrum sunscreen.',
    ],
    suitableCategories: ['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen', 'Treatment'],
    relevantIngredientIds: ['niacinamide', 'salicylic-acid', 'zinc', 'green-tea', 'kaolin'],
    cautionCharacteristics: [
      'Heavy occlusive creams may feel overly rich on oily areas.',
      'Aggressive drying cleansers or alcohol-heavy toners can impair barrier comfort.',
    ],
    usagePrecautions: [
      'Introduce targeted exfoliants gradually and avoid stacking multiple drying steps.',
      'Always verify texture and suitability on the actual product label.',
    ],
    cannotDetermine: [
      'Cannot determine hormonal, genetic, or underlying medical drivers of excess oil production.',
    ],
    preferredRoutine: 'AM | PM',
  },
  Dryness: {
    key: 'Dryness',
    displayName: 'Dryness',
    aliases: ['dryness', 'dry skin', 'dry', 'flaky', 'flakiness', 'tightness'],
    description:
      'Refers to skin that feels tight, rough, dull, or flaky due to limited surface oils or barrier lipids.',
    careGuidance: [
      'Favor gentle, non-stripping cleansers and lukewarm water.',
      'Apply hydrating steps onto slightly damp skin and seal with a moisturizing cream.',
      'Use caution with frequent exfoliation or strong retinoids.',
    ],
    suitableCategories: ['Cleanser', 'Moisturizer', 'Serum', 'Essence', 'Body Care'],
    relevantIngredientIds: ['ceramides', 'squalane', 'shea-butter', 'hyaluronic-acid', 'glycerin', 'panthenol', 'cholesterol-fatty-acids', 'urea'],
    cautionCharacteristics: [
      'Harsh foaming surfactants and high-strength exfoliating acids can aggravate flaking.',
      'Strong fragrance may irritate dry, barrier-stressed skin.',
    ],
    usagePrecautions: [
      'Introduce active ingredients only after skin feels consistently comfortable.',
      'Higher urea concentrations are generally intended for rough body skin rather than the face.',
    ],
    cannotDetermine: [
      'Cannot distinguish simple cosmetic dryness from eczema, dermatitis, or other medical skin conditions.',
    ],
    preferredRoutine: 'AM | PM',
  },
  Dehydration: {
    key: 'Dehydration',
    displayName: 'Dehydration',
    aliases: ['dehydration', 'dehydrated', 'water loss'],
    description:
      'Refers to a temporary lack of surface water in the skin that can make any skin type—including oily skin—feel tight or dull.',
    careGuidance: [
      'Layer lightweight humectant serums or essences on slightly damp skin.',
      'Seal hydration with a moisturizer matched to your skin type.',
      'Reduce overuse of foaming cleansers or exfoliating acids until comfort returns.',
    ],
    suitableCategories: ['Serum', 'Essence', 'Moisturizer', 'Cleanser'],
    relevantIngredientIds: ['hyaluronic-acid', 'glycerin', 'panthenol', 'aloe-vera', 'beta-glucan'],
    cautionCharacteristics: [
      'Applying humectants alone in very dry air without a moisturizer can increase evaporation.',
    ],
    usagePrecautions: ['Patch test new hydrating layers and keep routines consistent.'],
    cannotDetermine: [
      'Cannot objectively measure transepidermal water loss or systemic hydration status from a profile or photo.',
    ],
    preferredRoutine: 'AM | PM',
  },
  Dullness: {
    key: 'Dullness',
    displayName: 'Dullness',
    aliases: ['dullness', 'dull skin', 'dull', 'lack of radiance', 'tired-looking'],
    description:
      'Refers to skin that appears flat, tired, or lacking surface radiance—commonly influenced by dryness, buildup, or UV exposure.',
    careGuidance: [
      'Prioritize consistent hydration and gentle moisturizing first.',
      'Wear daily broad-spectrum sunscreen to help protect overall tone and radiance.',
      'Optional brightening antioxidants or mild exfoliation can be introduced gradually.',
    ],
    suitableCategories: ['Serum', 'Essence', 'Sunscreen', 'Treatment', 'Moisturizer'],
    relevantIngredientIds: ['vitamin-c', 'niacinamide', 'lactic-acid', 'glycolic-acid', 'licorice-root', 'pha'],
    cautionCharacteristics: [
      'Low-pH Vitamin C or AHA exfoliants can sting reactive or dry skin if introduced too quickly.',
    ],
    usagePrecautions: [
      'Pair exfoliants and morning antioxidants with broad-spectrum SPF.',
      'Introduce one brightening or exfoliating step at a time.',
    ],
    cannotDetermine: [
      'Cannot diagnose nutritional, sleep, hormonal, or medical causes of tired-looking skin.',
    ],
    preferredRoutine: 'AM',
  },
  'Dark Spots': {
    key: 'Dark Spots',
    displayName: 'Dark spots or pigmentation appearance (incl. uneven-looking skin tone)',
    aliases: [
      'dark spots',
      'dark spot',
      'pigmentation',
      'hyperpigmentation',
      'uneven-looking skin tone',
      'uneven skin tone',
      'uneven tone',
      'discoloration',
      'post-blemish marks',
      'melasma',
    ],
    description:
      'Refers to localized patches or uneven-looking areas of tone that appear darker than surrounding skin.',
    careGuidance: [
      'Consistent daily broad-spectrum sunscreen is the foundation for uneven-looking tone care.',
      'Avoid picking at blemishes to reduce the likelihood of lingering marks.',
      'Introduce tone-supporting cosmetic actives patiently and evaluate over weeks, not days.',
    ],
    suitableCategories: ['Sunscreen', 'Serum', 'Treatment'],
    relevantIngredientIds: ['vitamin-c', 'niacinamide', 'alpha-arbutin', 'tranexamic-acid', 'azelaic-acid', 'licorice-root'],
    cautionCharacteristics: [
      'Strong acids or harsh scrubbing can worsen irritation and the look of post-blemish marks.',
    ],
    usagePrecautions: [
      'Daily sunscreen is essential alongside any tone-targeting routine.',
      'Patch test brightening actives and introduce gradually.',
    ],
    cannotDetermine: [
      'Cannot identify underlying causes of pigmentation (e.g., melasma, sun damage, medication effects, or atypical pigmented lesions). Seek a dermatologist for changing or unusual spots.',
    ],
    preferredRoutine: 'AM',
  },
  Pores: {
    key: 'Pores',
    displayName: 'Visible pores',
    aliases: ['visible pores', 'enlarged pores', 'pores', 'clogged pores'],
    description:
      'Refers to pores that look more noticeable on the surface, often related to excess oil, texture, or congestion. No cosmetic product can permanently shrink pores.',
    careGuidance: [
      'Keep cleansing gentle and consistent to reduce surface oil buildup.',
      'Focus on lightweight hydration and oil-balancing care to improve the look of pore clarity.',
      'Protect collagen appearance with daily broad-spectrum sunscreen.',
    ],
    suitableCategories: ['Cleanser', 'Serum', 'Treatment'],
    relevantIngredientIds: ['niacinamide', 'salicylic-acid', 'kaolin', 'retinol', 'zinc'],
    cautionCharacteristics: [
      'Rough physical scrubs can irritate skin around pores.',
      'Over-layering heavy occlusive formulas may feel congesting on oily zones.',
    ],
    usagePrecautions: [
      'Avoid using strong BHA treatments and retinoids on the same evening.',
      'Set realistic expectations—cosmetic routines refine appearance rather than permanently altering pore structure.',
    ],
    cannotDetermine: [
      'Cannot accurately measure pore depth or confirm non-comedogenic claims without verified product testing.',
    ],
    preferredRoutine: 'PM',
  },
  'Uneven Texture': {
    key: 'Uneven Texture',
    displayName: 'Uneven texture',
    aliases: ['uneven texture', 'rough texture', 'bumpy texture', 'texture', 'roughness'],
    description:
      'Refers to skin surface that feels rough, bumpy, or inconsistent to the touch rather than smooth.',
    careGuidance: [
      'Maintain regular hydration and barrier support before adding exfoliation.',
      'Introduce gentle chemical exfoliation slowly—starting once or twice a week.',
      'Follow exfoliation routines with daily broad-spectrum sunscreen.',
    ],
    suitableCategories: ['Treatment', 'Serum', 'Essence', 'Body Care'],
    relevantIngredientIds: ['glycolic-acid', 'lactic-acid', 'mandelic-acid', 'salicylic-acid', 'pha', 'retinol', 'urea'],
    cautionCharacteristics: [
      'Stacking multiple AHAs, BHAs, or retinoids raises the risk of barrier irritation.',
      'Harsh physical scrubs can leave rough skin feeling raw.',
    ],
    usagePrecautions: [
      'Start slowly in the PM and monitor for stinging or peeling.',
      'Always pair exfoliating routines with daily SPF protection.',
    ],
    cannotDetermine: [
      'Cannot determine whether bumps or rough texture are cosmetic buildup versus keratosis pilaris, fungal folliculitis, or another dermatologic condition.',
    ],
    preferredRoutine: 'PM',
  },
  'Acne & Breakouts': {
    key: 'Acne & Breakouts',
    displayName: 'Blemish-prone appearance (Acne & Breakouts)',
    aliases: ['acne & breakouts', 'acne and breakouts', 'acne', 'breakouts', 'blemish-prone', 'blemish', 'blemishes', 'pimples', 'congestion'],
    description:
      'Refers to visible congestion or occasional blemishes that benefit from gentle cleansing, patience, and carefully paced cosmetic actives.',
    careGuidance: [
      'Keep cleansing gentle; aggressive scrubbing can irritate blemish-prone skin.',
      'Introduce targeted cosmetic actives one at a time while continuing to moisturize.',
      'Avoid picking at blemishes and wear daily sunscreen.',
    ],
    suitableCategories: ['Cleanser', 'Treatment', 'Serum', 'Moisturizer'],
    relevantIngredientIds: ['salicylic-acid', 'niacinamide', 'benzoyl-peroxide', 'azelaic-acid', 'tea-tree', 'zinc', 'sulfur'],
    cautionCharacteristics: [
      'Overusing multiple drying actives together can compromise the moisture barrier.',
      'Benzoyl peroxide can bleach fabrics and irritate sensitive skin.',
    ],
    usagePrecautions: [
      'Patch test targeted treatments and start gradually.',
      'Persistent, painful, cystic, or scarring breakouts warrant evaluation by a dermatologist.',
    ],
    cannotDetermine: [
      'Cannot diagnose clinical acne grade, hormonal causes, or prescribe medical treatments.',
    ],
    preferredRoutine: 'PM',
  },
  Redness: {
    key: 'Redness',
    displayName: 'Redness or irritation appearance',
    aliases: ['redness or irritation appearance', 'redness or irritation', 'redness', 'irritation appearance', 'irritation', 'flushing', 'rosacea'],
    description:
      'Refers to visible flushing, warmth, or mild irritated appearance that generally calls for calm, simplified skincare.',
    careGuidance: [
      'Simplify your routine to gentle basics and use lukewarm water.',
      'Pause strong exfoliating acids or retinoids when skin looks visibly flushed or reactive.',
      'Protect skin daily with gentle broad-spectrum sunscreen.',
    ],
    suitableCategories: ['Moisturizer', 'Cleanser', 'Serum', 'Essence', 'Sunscreen'],
    relevantIngredientIds: ['centella-asiatica', 'azelaic-acid', 'niacinamide', 'panthenol', 'colloidal-oatmeal', 'allantoin', 'ceramides'],
    cautionCharacteristics: [
      'Strong fragrance, harsh surfactants, low-pH acids, and extreme temperatures can worsen redness appearance.',
    ],
    usagePrecautions: [
      'Patch test calming formulas and introduce only one change at a time.',
      'Seek medical care for persistent flushing, burning, swelling, or signs of infection.',
    ],
    cannotDetermine: [
      'Cannot diagnose rosacea, contact dermatitis, allergic reactions, or inflammatory skin conditions.',
    ],
    preferredRoutine: 'AM | PM',
  },
  Sensitivity: {
    key: 'Sensitivity',
    displayName: 'Sensitive / reactive appearance',
    aliases: ['sensitivity', 'sensitive skin', 'sensitive', 'reactive', 'stinging'],
    description:
      'Refers to skin that frequently reacts with stinging, tightness, or redness when trying new skincare products.',
    careGuidance: [
      'Use minimal, gentle routines focused on cleansing, barrier moisturization, and sun protection.',
      'Patch test every new formulation before applying broadly.',
      'Avoid layering unnecessary active ingredients.',
    ],
    suitableCategories: ['Cleanser', 'Moisturizer', 'Essence', 'Serum', 'Sunscreen'],
    relevantIngredientIds: ['ceramides', 'panthenol', 'centella-asiatica', 'allantoin', 'colloidal-oatmeal', 'squalane'],
    cautionCharacteristics: [
      'Strong exfoliating acids, retinoids, benzoyl peroxide, tea tree, and unverified fragrance may trigger stinging.',
    ],
    usagePrecautions: [
      'Discontinue use if stinging, rash, or swelling develops.',
      'Catalog entries are not certified hypoallergenic or guaranteed irritant-free—always inspect real product labels.',
    ],
    cannotDetermine: [
      'Cannot identify specific personal allergens or predict individual product reactions.',
    ],
    preferredRoutine: 'AM | PM',
  },
  'Signs of Aging': {
    key: 'Signs of Aging',
    displayName: 'Fine-line appearance (Signs of Aging)',
    aliases: ['signs of aging', 'fine-line appearance', 'fine lines', 'fine line', 'wrinkles', 'aging', 'loss of firmness'],
    description:
      'Refers to the visible appearance of fine lines or reduced bounce over time, often influenced by UV exposure, dryness, and natural aging.',
    careGuidance: [
      'Prioritize daily morning broad-spectrum sunscreen as the foundational cosmetic step.',
      'Keep skin consistently hydrated to soften the look of fine dehydration lines.',
      'Introduce ingredients like retinol, bakuchiol, peptides, or Vitamin C gradually if tolerated.',
    ],
    suitableCategories: ['Sunscreen', 'Serum', 'Moisturizer', 'Treatment', 'Eye Care'],
    relevantIngredientIds: ['retinol', 'peptides', 'vitamin-c', 'bakuchiol', 'hyaluronic-acid', 'ceramides'],
    cautionCharacteristics: [
      'Retinol can cause dryness or peeling when started too often or layered with strong exfoliants.',
    ],
    usagePrecautions: [
      'Use retinoids in the PM only and follow with daily AM sunscreen.',
      'Consult a healthcare professional before using retinoids if pregnant or nursing.',
    ],
    cannotDetermine: [
      'Cannot quantify biological skin age, collagen density, or guaranteed cosmetic wrinkle reduction.',
    ],
    preferredRoutine: 'AM',
  },
  'Barrier Support': {
    key: 'Barrier Support',
    displayName: 'Barrier support',
    aliases: ['barrier support', 'moisture barrier', 'skin barrier', 'barrier'],
    description:
      'Focuses on maintaining the outermost protective layer of the skin so hydration stays in and external stressors feel less irritating.',
    careGuidance: [
      'Pause harsh exfoliants or excessive cleansing while focusing on comfort.',
      'Use gentle cleansers and lipid-supporting moisturizers consistently.',
      'Apply daily broad-spectrum sunscreen.',
    ],
    suitableCategories: ['Moisturizer', 'Cleanser', 'Serum', 'Essence', 'Body Care'],
    relevantIngredientIds: ['ceramides', 'cholesterol-fatty-acids', 'panthenol', 'squalane', 'centella-asiatica', 'beta-glucan'],
    cautionCharacteristics: [
      'Frequent exfoliation, hot water, and stripping surfactants can weaken barrier comfort.',
    ],
    usagePrecautions: ['Reintroduce active ingredients slowly only once skin feels calm and comfortable.'],
    cannotDetermine: [
      'Cannot measure physical skin barrier integrity or diagnose inflammatory barrier disorders.',
    ],
    preferredRoutine: 'AM | PM',
  },
};

const CANONICAL_CONCERNS = Object.keys(CONCERN_RULES);
const NEGATION_PATTERN = /\b(not|no|without|never|free of|don't have|do not have)\s+/i;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isNegatedAt(text, matchIndex) {
  const prefix = text.slice(Math.max(0, matchIndex - 22), matchIndex);
  return NEGATION_PATTERN.test(prefix) && /\s$/.test(prefix.slice(-1) || '')
    ? /\b(not|no|without|never|free of|don't have|do not have)\s+$/i.test(prefix)
    : false;
}

/**
 * Resolves a single concern string or alias into a canonical concern key.
 * Guards against simple negation (e.g., "not dry" -> null) so rules never
 * invent a concern the user explicitly negated.
 */
function normalizeConcernKey(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower === 'not sure' || lower === 'none' || lower === 'unknown' || lower === 'uncertain') {
    return null;
  }

  const exact = CANONICAL_CONCERNS.find((key) => key.toLowerCase() === lower);
  if (exact) return exact;

  // Prefer longest alias match first to avoid short collisions
  const aliasPairs = [];
  for (const [key, rule] of Object.entries(CONCERN_RULES)) {
    for (const alias of rule.aliases) {
      aliasPairs.push({ key, alias: alias.toLowerCase() });
    }
  }
  aliasPairs.sort((a, b) => b.alias.length - a.alias.length);

  for (const { key, alias } of aliasPairs) {
    const regex = new RegExp(`\\b${escapeRegex(alias)}\\b`, 'i');
    const hit = regex.exec(lower);
    if (hit && !isNegatedAt(lower, hit.index)) {
      return key;
    }
  }
  return null;
}

/**
 * Extracts all non-negated canonical concerns from a free-text string or array.
 */
function extractConcernKeys(input) {
  if (Array.isArray(input)) {
    const out = [];
    for (const item of input) {
      const key = normalizeConcernKey(item);
      if (key && !out.includes(key)) out.push(key);
    }
    return out;
  }
  if (typeof input !== 'string' || !input.trim()) return [];
  const lower = input.toLowerCase();
  const hits = [];

  for (const [key, rule] of Object.entries(CONCERN_RULES)) {
    for (const alias of rule.aliases) {
      const regex = new RegExp(`\\b${escapeRegex(alias)}\\b`, 'gi');
      let match;
      while ((match = regex.exec(lower)) !== null) {
        if (!isNegatedAt(lower, match.index)) {
          hits.push({ key, index: match.index });
          break;
        }
      }
      if (hits.some((h) => h.key === key)) break;
    }
  }

  hits.sort((a, b) => a.index - b.index);
  return [...new Set(hits.map((h) => h.key))];
}

function getConcernRule(concern) {
  const key = normalizeConcernKey(concern);
  if (!key) return null;
  return CONCERN_RULES[key];
}

module.exports = {
  CONCERN_RULES,
  CANONICAL_CONCERNS,
  normalizeConcernKey,
  extractConcernKeys,
  getConcernRule,
};
