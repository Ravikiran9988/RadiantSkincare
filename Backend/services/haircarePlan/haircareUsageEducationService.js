const HAIR_CATEGORY_USAGE = {
  Shampoo: {
    purpose: 'Cleanses the scalp and lifts oil, sweat, and product buildup.',
    generalGuidance:
      'Wet hair with lukewarm water, gently massage shampoo into the scalp with fingertips (avoid sharp fingernails), and rinse thoroughly. Repeat only if buildup or heavy styling warrants it per product label.',
    frequency: 'Adjust based on scalp comfort, sweat, and label directions—no single schedule suits everyone.',
    whatToLookFor: 'Gentle cleansing suited to your self-reported scalp type; check label if you avoid fragrance or specific surfactants.',
    patchTestGuidance: 'Patch test new shampoos or clarifying washes before full scalp use if your scalp is reactive.',
    precautions: [
      'Avoid overly aggressive scrubbing or very hot water.',
      'Follow packaging instructions on contact time and rinsing.',
    ],
  },
  Conditioner: {
    purpose: 'Adds slip for gentle detangling and softens mid-lengths and ends.',
    generalGuidance:
      'Apply conditioner mainly along mid-lengths and ends (keeping heavier textures off oily roots unless directions suggest otherwise). Rinse thoroughly per label.',
    frequency: 'Commonly used after shampooing, adjusted to hair texture and comfort.',
    whatToLookFor: 'Lighter weight textures for fine/straight/wavy hair or richer conditioning textures for dry/curly/coily lengths.',
    patchTestGuidance: 'Check full ingredient list (INCI) for known sensitivities before use.',
    precautions: ['Rinse well if hair weighs down or builds up easily.'],
  },
  'Hair mask': {
    purpose: 'Provides occasional richer conditioning for dry, rough, or processed strands.',
    generalGuidance:
      'Use in place of or alongside regular conditioner according to manufacturer instructions. Leave on only for the timeframe directed on the packaging.',
    frequency: 'Occasional use per product label—avoid unnecessarily frequent heavy masks if hair feels coated.',
    whatToLookFor: 'Conditioning emollients matched to strand thickness and porosity.',
    patchTestGuidance: 'Patch test before full application if reactive to fragrance or botanical extracts.',
    precautions: ['More frequent masking does not automatically yield better results and may weigh down fine or low-porosity hair.'],
  },
  'Leave-in conditioner': {
    purpose: 'Offers lightweight ongoing moisture and detangling slip between washes.',
    generalGuidance:
      'Apply to clean, damp lengths and ends according to product directions. Lighter sprays often feel easier on fine/wavy strands, while creams suit thicker dry curls.',
    frequency: 'Typically used on wash days or light refreshes as needed per label.',
    whatToLookFor: 'Texture weight matched to hair density, strand thickness, and porosity.',
    patchTestGuidance: 'Introduce one new leave-in product at a time and monitor scalp/neck comfort.',
    precautions: ['Avoid overloading roots if your scalp feels oily quickly.'],
  },
  'Hair oil': {
    purpose: 'Adds cosmetic shine appearance, slip, and surface friction reduction.',
    generalGuidance:
      'Smooth a small amount onto damp or dry ends per label instructions. Note: oils are occlusive/coating cosmetics—they are NOT interchangeable with water-based moisturizers or conditioners.',
    frequency: 'Optional light use as needed; start sparingly.',
    whatToLookFor: 'Lightweight vs richer plant oil blends suited to your hair weight and fragrance preference.',
    patchTestGuidance: 'Patch test botanical oils before applying near the scalp or hairline.',
    precautions: [
      'No cosmetic oil is proven by this platform to cause hair growth or cure hair loss.',
      'Heavy oils can contribute to buildup on low-porosity or fine hair.',
    ],
  },
  'Styling products': {
    purpose: 'Helps hold shape, reduce flyaways, or add temporary lift or definition.',
    generalGuidance:
      'Apply sparingly per label instructions and distribute evenly on damp or dry hair as specified. Wash thoroughly over time to manage buildup.',
    frequency: 'Optional—use only on days you want styling support.',
    whatToLookFor: 'Light gels, mousses, or creams matching your styling goal and humidity conditions.',
    patchTestGuidance: 'Check labels for fragrance or drying alcohols if sensitive.',
    precautions: ['Excessive layering can lead to product buildup and dullness.'],
  },
  'Curl-care products': {
    purpose: 'Supports natural wave, curl, or coil clumping and moisture comfort.',
    generalGuidance:
      'Smooth or scrunch gently through damp hair per packaging guidance, letting strands dry with minimal friction.',
    frequency: 'Wash days and optional gentle refreshes as tolerated.',
    whatToLookFor: 'Balanced slip and hold weight without overloading looser waves.',
    patchTestGuidance: 'Introduce one new styler at a time to see how curls respond.',
    precautions: ['Cosmetic products support your natural pattern—they cannot permanently change hair shape.'],
  },
  'Scalp-care cosmetic products': {
    purpose: 'Supports general cosmetic scalp comfort (such as gentle soothing or pre-wash buildup care).',
    generalGuidance:
      'Apply gently to the scalp per product label instructions. Stop use if stinging or redness develops.',
    frequency: 'Follow packaging instructions; avoid stacking multiple leave-on scalp products.',
    whatToLookFor: 'Simple, minimal formulas aligned with your fragrance preference and sensitivities.',
    patchTestGuidance: 'Strongly recommended: patch test behind the ear for 24–48 hours before full scalp use.',
    precautions: [
      'Cosmetic scalp products do not diagnose or treat dandruff, fungal infections, or medical scalp conditions.',
      'Consult a healthcare professional for persistent flaking, itching, or discomfort.',
    ],
  },
  Serum: {
    purpose: 'Smooths surface frizz and enhances cosmetic gloss along lengths and ends.',
    generalGuidance: 'Apply sparingly to lengths and ends per label directions; keep away from oily roots.',
    frequency: 'Optional cosmetic finishing step as needed.',
    whatToLookFor: 'Lightweight smoothing formulas suited to your buildup tolerance.',
    patchTestGuidance: 'Check INCI list if avoiding specific silicones or fragrances.',
    precautions: ['Avoid applying excessive amounts that make strands feel greasy or limp.'],
  },
};

const HAIR_BEGINNER_MODULES = [
  {
    id: 'hair-types',
    title: 'Understanding straight, wavy, curly and coily hair',
    summary: 'Hair patterns range from straight (Type 1) to coily (Type 4), and patterns can vary across the same head.',
    details: 'Broad hair type offers a helpful starting clue for how easily natural scalp oils travel along strands, though thickness and porosity also matter.',
  },
  {
    id: 'hair-porosity',
    title: 'Understanding hair porosity',
    summary: 'Porosity describes how hair tends to absorb and hold moisture—low, medium, or high.',
    details: 'Porosity can change along the shaft due to heat, sunlight, or coloring. Simple home tests are informal clues rather than scientifically precise measurements.',
  },
  {
    id: 'scalp-characteristics',
    title: 'Understanding scalp characteristics',
    summary: 'Your scalp can feel oily, dry, balanced, combination, or sensitive independently of your hair lengths.',
    details: 'Observe how your scalp feels 1–2 days after washing to guide cleansing habits. Your skin type on your face does not dictate your scalp type.',
  },
  {
    id: 'scalp-vs-lengths',
    title: 'Difference between scalp care and hair-length care',
    summary: 'Shampoo primarily cares for the scalp; conditioners, masks, and leave-ins primarily care for hair lengths and ends.',
    details: 'Separating those two jobs helps keep roots comfortable and clean while preventing ends from feeling dry or rough.',
  },
  {
    id: 'shampoo-conditioner-basics',
    title: 'Shampoo and conditioner basics',
    summary: 'Gentle scalp cleansing followed by length-focused conditioning forms the core of most simple hair routines.',
    details: 'Use lukewarm water, rinse thoroughly, and follow the actual product packaging instructions rather than assuming more product cleans better.',
  },
  {
    id: 'leave-in-basics',
    title: 'Understanding leave-in conditioners',
    summary: 'Leave-in conditioners stay on the lengths after washing to add light slip and moisture comfort.',
    details: 'Fine or low-porosity strands often prefer light sprays or lotions, while drier or curlier hair may prefer richer creams.',
  },
  {
    id: 'hair-mask-edu',
    title: 'Hair mask education',
    summary: 'Masks offer concentrated periodic conditioning—usually helpful occasionally rather than every wash.',
    details: 'Follow the manufacturer’s listed contact time. Leaving a mask on longer than directed does not automatically provide extra benefit.',
  },
  {
    id: 'detangling-techniques',
    title: 'Detangling techniques',
    summary: 'Always work gently from the ends upward to reduce snapping and knots.',
    details: 'Many wavy, curly, and coily patterns detangle more gently when damp with conditioner slip rather than dry brushing.',
  },
  {
    id: 'frizz-dryness',
    title: 'Frizz and dryness education',
    summary: 'Frizz is a natural surface response to dryness, friction, and ambient humidity—not a flaw.',
    details: 'Gentle towel drying, appropriate conditioning, and light finishing steps help reduce rough feel, though hair still responds to weather.',
  },
  {
    id: 'product-buildup',
    title: 'Product buildup education',
    summary: 'Accumulated styling products, oils, and minerals can make hair feel coated, limp, or dull.',
    details: 'An occasional gentle clarifying wash and lighter layering habits help reset comfort when buildup appears.',
  },
  {
    id: 'heat-styling',
    title: 'Heat styling precautions',
    summary: 'Frequent high heat can gradually leave strands feeling dry, rough, or brittle.',
    details: 'Using lower temperatures, less frequent heat styling, and following heat-protectant product label instructions helps limit wear.',
  },
  {
    id: 'chemical-coloring',
    title: 'Chemical treatment and coloring considerations',
    summary: 'Coloring, bleaching, relaxing, or perming can raise porosity and make strands more fragile.',
    details: 'Gentle cleansing, steady conditioning, and cautious heat habits are especially useful on chemically treated hair.',
  },
  {
    id: 'product-labels',
    title: 'Understanding product labels',
    summary: 'Always read the actual retail ingredient list (INCI), directions, warnings, and fragrance notes.',
    details: 'RadiantSkincare cannot verify brand-specific concentrations, certifications, or instructions unless verified product data is available.',
  },
  {
    id: 'gradual-intro',
    title: 'Introducing products gradually',
    summary: 'Introduce one new haircare product at a time and watch how your scalp and lengths respond.',
    details: 'Patch testing before applying a new shampoo or scalp product helps identify sensitivities earlier.',
  },
  {
    id: 'results-vary',
    title: 'Understanding that results vary',
    summary: 'Haircare outcomes differ from person to person and shift with weather, haircuts, and consistency.',
    details: 'No cosmetic product guarantees hair growth, permanent texture changes, or instant repair of split ends.',
  },
];

function buildHairUsageGuidance(category, product = null) {
  const base = HAIR_CATEGORY_USAGE[category] || {
    purpose: 'Supports cosmetic haircare comfort.',
    generalGuidance: 'Use gently according to the directions printed on the product label.',
    frequency: 'Follow product label directions.',
    whatToLookFor: 'Formulations matched to your hair profile and sensitivities.',
    patchTestGuidance: 'Patch test new products before full use.',
    precautions: ['Always read and follow the retail product label instructions.'],
  };

  return {
    purpose: base.purpose,
    generalGuidanceLabel: 'General educational guidance',
    generalGuidance: base.generalGuidance,
    manufacturerInstructions: product?.howToUse || null,
    manufacturerInstructionsAvailable: Boolean(product?.howToUse),
    manufacturerInstructionsNote: product?.howToUse
      ? 'Reference instructions from catalog entry; verify actual packaging.'
      : 'Manufacturer instructions are unavailable because no verified haircare product entry exists in the catalog yet. Follow the directions printed on the retail bottle.',
    recommendedAmount: null,
    recommendedAmountNote: 'Exact quantities and concentrations are not specified—follow actual product label directions.',
    frequency: base.frequency,
    whatToLookFor: base.whatToLookFor,
    patchTestGuidance: base.patchTestGuidance,
    precautions: [...new Set([...(base.precautions || []), 'Verify retail packaging for warnings and fragrance/allergen notes.'])],
  };
}

module.exports = {
  HAIR_CATEGORY_USAGE,
  HAIR_BEGINNER_MODULES,
  buildHairUsageGuidance,
};
