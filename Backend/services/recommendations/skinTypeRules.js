const CANONICAL_SKIN_TYPES = ['Oily', 'Dry', 'Normal', 'Combination', 'Sensitive', 'Uncertain'];

const SKIN_TYPE_RULES = {
  Oily: {
    key: 'Oily',
    label: 'Oily',
    summary:
      'Skin tends to show excess midday shine across much of the face. Balanced cleansing and lightweight hydration help keep skin comfortable without skipping moisturizer or sunscreen.',
    carePrinciples: [
      'Cleanse gently rather than stripping oil, which can leave the barrier uncomfortable.',
      'Choose lightweight gel or lotion textures where available, and keep daily moisturizing in place.',
      'Introduce blemish- or oil-balancing actives one at a time and pair with daily broad-spectrum sunscreen.',
    ],
    preferredCategories: ['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen', 'Treatment'],
    preferredTextures: ['gel', 'fluid', 'lightweight lotion'],
    preferredIngredientIds: ['niacinamide', 'salicylic-acid', 'zinc', 'hyaluronic-acid', 'green-tea'],
    cautionCharacteristics: [
      'Very heavy occlusive balms or thick butters may feel greasy on oily areas.',
      'Harsh foaming cleansers or over-exfoliation can trigger rebound discomfort and barrier stress.',
    ],
    limitations: [
      'Catalog entries do not carry verified non-comedogenic testing certifications.',
      'Oiliness shifts with weather, humidity, season, and routine changes.',
    ],
  },
  Dry: {
    key: 'Dry',
    label: 'Dry',
    summary:
      'Skin tends to feel tight, rough, or flaky after cleansing. Gentle cleansing and barrier-supporting moisturizers help improve daily skin comfort.',
    carePrinciples: [
      'Favor gentle, low-foam cleansing with lukewarm water instead of hot water.',
      'Apply humectant serums onto slightly damp skin and seal with a moisturizing cream.',
      'Introduce exfoliating acids or retinoids cautiously and less frequently.',
    ],
    preferredCategories: ['Cleanser', 'Serum', 'Essence', 'Moisturizer', 'Sunscreen', 'Body Care'],
    preferredTextures: ['cream', 'rich lotion', 'hydrating essence'],
    preferredIngredientIds: ['ceramides', 'hyaluronic-acid', 'glycerin', 'squalane', 'panthenol', 'cholesterol-fatty-acids', 'shea-butter'],
    cautionCharacteristics: [
      'Strong foaming cleansers, high-strength exfoliating acids, and alcohol-heavy formulas may worsen tightness.',
      'Humectants applied alone without a moisturizer can feel drying in low-humidity air.',
    ],
    limitations: [
      'Skin dryness can overlap with dehydration or environmental stress; this guide is non-diagnostic.',
      'Catalog entries do not provide verified lipid percentages or clinical hydration claims.',
    ],
  },
  Normal: {
    key: 'Normal',
    label: 'Normal',
    summary:
      'Skin generally feels balanced without pronounced oiliness or tightness. A steady cleanse, hydrate, moisturize, and sunscreen framework keeps care straightforward.',
    carePrinciples: [
      'Keep your routine simple and consistent before adding optional targeted actives.',
      'Prioritize daily morning broad-spectrum sunscreen regardless of weather.',
      'Adjust texture lightness or richness gradually as seasons change.',
    ],
    preferredCategories: ['Cleanser', 'Serum', 'Essence', 'Moisturizer', 'Sunscreen'],
    preferredTextures: ['balanced lotion', 'light cream', 'serum'],
    preferredIngredientIds: ['glycerin', 'hyaluronic-acid', 'niacinamide', 'ceramides', 'vitamin-c', 'panthenol'],
    cautionCharacteristics: [
      'Layering too many unnecessary actives can disrupt otherwise comfortable skin.',
    ],
    limitations: [
      'Balanced skin can still experience temporary sensitivity, redness, or seasonal shifts.',
    ],
  },
  Combination: {
    key: 'Combination',
    label: 'Combination',
    summary:
      'Skin typically produces more oil in the T-zone (forehead, nose, chin) while feeling normal or drier on the cheeks. Adaptable layering helps address both zones comfortably.',
    carePrinciples: [
      'Use a gentle daily cleanser that cleans oilier areas without stripping drier cheeks.',
      'Apply lightweight hydration all over and layer extra moisturizer only where skin feels dry.',
      'Limit targeted oil- or pore-focused actives to areas that need them.',
    ],
    preferredCategories: ['Cleanser', 'Serum', 'Essence', 'Moisturizer', 'Sunscreen', 'Treatment'],
    preferredTextures: ['lightweight gel-cream', 'hydrating serum', 'balanced lotion'],
    preferredIngredientIds: ['niacinamide', 'hyaluronic-acid', 'panthenol', 'ceramides', 'glycerin', 'squalane'],
    cautionCharacteristics: [
      'Treating the entire face with strong oil-stripping formulas can over-dry cheeks.',
      'Heavy creams applied all over may feel congesting on an oily T-zone.',
    ],
    limitations: [
      'Combination zones often vary by humidity and season; adjust layering based on comfort.',
    ],
  },
  Sensitive: {
    key: 'Sensitive',
    label: 'Sensitive',
    summary:
      'Skin tends to flush, sting, or feel irritated easily when exposed to new products or strong actives. Simpler routines and cautious introductions matter most.',
    carePrinciples: [
      'Keep routines streamlined with gentle cleansing, barrier moisturization, and daily sunscreen.',
      'Patch test every new product on a small area before full-face application.',
      'Introduce only one new product at a time and pause strong actives when skin feels reactive.',
    ],
    preferredCategories: ['Cleanser', 'Moisturizer', 'Essence', 'Serum', 'Sunscreen'],
    preferredTextures: ['gentle cream', 'low-lather cleanser', 'minimal calming serum'],
    preferredIngredientIds: ['ceramides', 'panthenol', 'centella-asiatica', 'colloidal-oatmeal', 'allantoin', 'squalane', 'glycerin'],
    cautionCharacteristics: [
      'Strong exfoliating acids, retinoids, benzoyl peroxide, and low-pH Vitamin C may provoke stinging.',
      'Fragrance, essential oils, and botanical extracts can irritate reactive skin—verify actual product labels.',
    ],
    limitations: [
      'Catalog entries are not certified hypoallergenic, dermatologist-tested, or fragrance-free unless explicitly noted.',
      'Persistent stinging, burning, or severe rashes require professional evaluation—not cosmetic matching.',
    ],
  },
  Uncertain: {
    key: 'Uncertain',
    label: 'Uncertain / Insufficient information',
    summary:
      'A skin type has not been confirmed or available signals are uncertain. General, gentle foundational skincare guidance is offered instead of forcing a personalized match.',
    carePrinciples: [
      'Stick to gentle, straightforward basics (gentle cleanser, hydrating moisturizer, and broad-spectrum sunscreen) while learning how your skin behaves.',
      'Complete or update the manual skin profile questionnaire to receive tailored skin-type matching.',
      'Avoid layering strong exfoliants or retinoids until you understand your skin sensitivity.',
    ],
    preferredCategories: ['Cleanser', 'Moisturizer', 'Sunscreen', 'Essence'],
    preferredTextures: ['gentle balanced formulas'],
    preferredIngredientIds: ['glycerin', 'ceramides', 'hyaluronic-acid', 'panthenol'],
    cautionCharacteristics: [
      'Avoid jumping straight into multiple targeted active treatments without knowing your baseline tolerance.',
    ],
    limitations: [
      'Skin type is unknown or uncertain; recommendations cannot be reliably customized by skin type yet.',
      'Do not rely on unconfirmed or uncertain AI estimates as a definite skin type.',
    ],
  },
};

function normalizeSkinTypeKey(input) {
  if (!input || typeof input !== 'string') return 'Uncertain';
  const trimmed = input.trim();
  if (!trimmed) return 'Uncertain';
  const lower = trimmed.toLowerCase();
  if (
    lower === 'not sure' ||
    lower === 'uncertain' ||
    lower === 'unknown' ||
    lower === 'insufficient' ||
    lower.includes('insufficient information')
  ) {
    return 'Uncertain';
  }
  const match = CANONICAL_SKIN_TYPES.find((type) => type.toLowerCase() === lower);
  return match || null;
}

function getSkinTypeRule(skinType) {
  const key = normalizeSkinTypeKey(skinType);
  if (!key) return null;
  return SKIN_TYPE_RULES[key];
}

module.exports = {
  CANONICAL_SKIN_TYPES,
  SKIN_TYPE_RULES,
  normalizeSkinTypeKey,
  getSkinTypeRule,
};
