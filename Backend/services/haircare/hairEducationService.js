const HAIR_TYPE_GUIDE = {
  Straight: {
    key: 'Straight',
    label: 'Straight (Type 1)',
    subcategories: [
      { code: '1A', description: 'Very straight and soft; tends to resist holding curl.' },
      { code: '1B', description: 'Mostly straight with subtle body or bend.' },
      { code: '1C', description: 'Straight with slightly coarser texture or light wave potential.' },
    ],
    summary:
      'Straight hair generally allows natural scalp oils to travel down the strand more easily than curled patterns, which can mean quicker oiliness at the roots or weighing down from heavy products.',
    carePatterns: [
      'Lightweight conditioning (focusing mid-lengths to ends) helps keep strands soft without heaviness.',
      'Gentle periodic cleansing helps remove buildup if roots look flat or oily.',
    ],
    limitations: [
      'Subcategories (1A–1C) are optional visual guides—strand thickness and density often matter just as much as pattern.',
    ],
  },
  Wavy: {
    key: 'Wavy',
    label: 'Wavy (Type 2)',
    subcategories: [
      { code: '2A', description: 'Fine, loose S-shaped waves that flatten easily.' },
      { code: '2B', description: 'More defined S-waves starting closer to mid-length; may frizz in humidity.' },
      { code: '2C', description: 'Pronounced, fuller waves bordering on loose curls.' },
    ],
    summary:
      'Wavy hair sits between straight and curly patterns. Lightweight moisture and minimal-weight styling often help waves keep movement without feeling coated.',
    carePatterns: [
      'Focus heavier conditioners on mid-lengths and ends rather than the scalp.',
      'Consider lighter leave-in or styling options if waves lose shape quickly.',
    ],
    limitations: [
      'Waves often look straighter when brushed dry and more defined when damp; patterns can vary across the head.',
    ],
  },
  Curly: {
    key: 'Curly',
    label: 'Curly (Type 3)',
    subcategories: [
      { code: '3A', description: 'Loose, springy curls roughly the width of sidewalk chalk.' },
      { code: '3B', description: 'More defined ringlets with noticeable volume and frizz sensitivity.' },
      { code: '3C', description: 'Tighter, densely packed corkscrew curls.' },
    ],
    summary:
      'Curly strands bend along their length, which can slow scalp oils from reaching the ends. Moisture, gentle detangling, and minimizing friction often support comfort and curl definition.',
    carePatterns: [
      'Detangle gently when damp with slip (such as conditioner) to reduce mechanical snapping.',
      'Layered hydration (conditioner, optional leave-in, and light sealing if needed) helps manage dryness and frizz.',
    ],
    limitations: [
      'Curl patterns vary across the same head and change with humidity, haircuts, and styling habits.',
    ],
  },
  Coily: {
    key: 'Coily',
    label: 'Coily (Type 4)',
    subcategories: [
      { code: '4A', description: 'Tightly coiled S-shaped curls with visible spring.' },
      { code: '4B', description: 'Z-patterned bends with high shrinkage and delicate texture.' },
      { code: '4C', description: 'Very tightly coiled or densely packed pattern with high fragility when dry.' },
    ],
    summary:
      'Coily hair typically has the highest number of bends along the shaft, making ends more prone to dryness and mechanical tangling. Gentle handling and moisture-focused care are common priorities.',
    carePatterns: [
      'Gentle cleansing and generous conditioning support slip and easier detangling.',
      'Avoid aggressive dry brushing or excessive heat to limit breakage appearance.',
    ],
    limitations: [
      'Type 4 hair responds differently depending on density, strand thickness, and porosity—no single routine suits everyone.',
    ],
  },
  Unknown: {
    key: 'Unknown',
    label: 'Unknown / Not sure',
    subcategories: [],
    summary:
      'If you are unsure of your hair pattern, focus on gentle cleansing, conditioning lengths/ends, and observing how your hair behaves after air-drying.',
    carePatterns: [
      'Start with balanced basics before selecting specialized curl or heavy oil products.',
      'Try the guided manual assessment when convenient—it stays optional and non-definitive.',
    ],
    limitations: [
      'Hair pattern is currently unset or uncertain; category guidance stays general until more profile information is added.',
    ],
  },
};

const POROSITY_GUIDE = {
  Low: {
    key: 'Low',
    label: 'Low porosity',
    summary:
      'Low-porosity hair describes strands whose cuticles tend to lie flatter, so water and thicker products may take longer to absorb and heavier oils can sometimes sit on top and contribute to buildup.',
    carePatterns: [
      'Lighter, water-based hydration and periodic gentle clarifying can help prevent coated feel.',
      'Avoid layering many heavy butters or oils unnecessarily.',
    ],
    disclaimer:
      'Porosity describes general cosmetic behavior (how hair tends to absorb and retain moisture). Simple home tests are not scientifically definitive.',
  },
  Medium: {
    key: 'Medium',
    label: 'Medium / Normal porosity',
    summary:
      'Medium-porosity hair generally absorbs and retains moisture fairly comfortably without excessive buildup or rapid drying.',
    carePatterns: [
      'Balanced conditioning and occasional gentle cleansing when product buildup appears usually work well.',
      'Adjust richness subtly across humid vs dry seasons.',
    ],
    disclaimer:
      'Porosity describes general cosmetic behavior. Home observations are approximate educational clues, not lab measurements.',
  },
  High: {
    key: 'High',
    label: 'High porosity',
    summary:
      'High-porosity hair tends to absorb water quickly and may also lose moisture quickly, feeling dry, rough, or frizzy—especially after heat styling, coloring, or chemical services.',
    carePatterns: [
      'Richer conditioning, leave-in moisture, and gentle sealing layers can help strands feel smoother and hold hydration.',
      'Minimize high-heat styling and harsh cleansing to reduce further cuticle wear.',
    ],
    disclaimer:
      'Porosity can vary from roots to ends (especially if hair is colored or heat-styled). Simple self-checks are not scientifically definitive.',
  },
  Unknown: {
    key: 'Unknown',
    label: 'Unknown / Not sure',
    summary:
      'Not knowing your porosity is completely normal. Pay attention to whether hair feels weighed down easily (often lighter care) or dries out quickly (often richer conditioning).',
    carePatterns: [
      'Begin with moderate-weight conditioning and adjust based on real-world feel.',
    ],
    disclaimer:
      'No definitive porosity measurement is performed by RadiantSkincare.',
  },
};

const SCALP_TYPE_GUIDE = {
  Oily: {
    key: 'Oily',
    label: 'Oily scalp',
    summary: 'Self-reported tendency for the scalp or roots to feel greasy or look flat relatively soon after washing.',
    carePatterns: [
      'Focus shampoo cleansing on the scalp and keep conditioner mainly on mid-lengths and ends.',
      'Adjust wash frequency to comfort rather than forcing an overly rigid schedule.',
    ],
  },
  Dry: {
    key: 'Dry',
    label: 'Dry scalp',
    summary: 'Self-reported feeling of tightness, dryness, or mild dry-feeling surface on the scalp.',
    carePatterns: [
      'Use gentler, less stripping shampoos and lukewarm water.',
      'Avoid overly hot blow-drying aimed directly at the scalp.',
    ],
  },
  Balanced: {
    key: 'Balanced',
    label: 'Balanced scalp',
    summary: 'Self-reported scalp that generally feels comfortable—neither noticeably oily nor tight soon after cleansing.',
    carePatterns: [
      'Maintain a steady, gentle cleansing rhythm tailored to sweat, styling products, and environment.',
    ],
  },
  Combination: {
    key: 'Combination',
    label: 'Combination scalp',
    summary: 'Self-reported mix—such as oily roots in some zones and dryness or tightness elsewhere.',
    carePatterns: [
      'Use balanced scalp cleansing and apply richer conditioning selectively away from oily root areas.',
    ],
  },
  Sensitive: {
    key: 'Sensitive',
    label: 'Sensitive or easily irritated scalp',
    summary: 'Self-reported tendency for the scalp to itch, sting, or feel reactive when trying new products.',
    carePatterns: [
      'Keep scalp products simple, introduce one new product at a time, and patch test when possible.',
      'Check labels carefully for fragrance or strong surfactants if you know they irritate you.',
    ],
  },
  Unknown: {
    key: 'Unknown',
    label: 'Not sure',
    summary: 'Scalp characteristics have not been confirmed yet. Gentle, balanced scalp cleansing is a neutral starting point.',
    carePatterns: [
      'Notice how your scalp feels 1–2 days after washing to identify your baseline comfort.',
    ],
  },
};

const HAIR_CONCERN_RULES = {
  Dryness: {
    key: 'Dryness',
    displayName: 'Dryness',
    description: 'Strands feel rough, parched, or lacking softness—most commonly toward mid-lengths and ends.',
    contributingFactors: ['Low humidity or cold air', 'Frequent harsh cleansing or hot water', 'Heat styling or chemical processing', 'Natural curl/coil structure'],
    careGuidance: ['Focus conditioning on lengths and ends.', 'Consider a leave-in conditioner or periodic hair mask.', 'Use lukewarm water rather than very hot rinses.'],
    relevantCategories: ['Conditioner', 'Leave-in conditioner', 'Hair mask', 'Hair oil'],
    relevantIngredientGroups: ['humectants', 'emollients', 'conditioning-agents', 'oils'],
    precautions: ['Avoid overloading fine or low-porosity hair with heavy oils all at once.'],
    limitations: ['Cosmetic care softens feel temporarily; it cannot repair internal structural damage permanently.'],
  },
  Frizz: {
    key: 'Frizz',
    displayName: 'Frizz',
    description: 'Raised outer cuticle appearance creating halos or puffy flyaways, often more noticeable in humid or dry weather.',
    contributingFactors: ['Humidity swings', 'Dryness or heat friction', 'Rough towel drying', 'Dry brushing of waves/curls'],
    careGuidance: ['Pat or squeeze water gently with a soft towel.', 'Use conditioning and light smoothing/styling layers on damp hair.', 'Limit high-heat tools and harsh friction on pillowcases.'],
    relevantCategories: ['Conditioner', 'Leave-in conditioner', 'Serum', 'Styling products'],
    relevantIngredientGroups: ['emollients', 'conditioning-agents', 'silicones', 'oils'],
    precautions: ['Start with a small amount of smoothing serum or styling product to avoid heaviness.'],
    limitations: ['Frizz can be managed cosmetically, though hair naturally reacts to local humidity.'],
  },
  'Lack of shine': {
    key: 'Lack of shine',
    displayName: 'Lack of shine',
    description: 'Hair looks dull or flat rather than reflecting light smoothly along the strand surface.',
    contributingFactors: ['Product or mineral buildup', 'Dry or rough cuticle surface', 'Frequent heat or UV exposure'],
    careGuidance: ['Clarify gently if buildup makes hair feel coated.', 'Keep lengths conditioned and limit unnecessary heat.', 'Lightweight smoothing serums can boost surface gloss cosmetically.'],
    relevantCategories: ['Shampoo', 'Conditioner', 'Serum', 'Hair mask'],
    relevantIngredientGroups: ['cleansing-agents', 'silicones', 'emollients', 'conditioning-agents'],
    precautions: ['Over-clarifying can increase dryness—pace clarifying washes carefully.'],
    limitations: ['Natural shine varies by hair color, texture, and lighting; curly/coily hair naturally diffuses more light than straight hair.'],
  },
  Tangling: {
    key: 'Tangling',
    displayName: 'Tangling',
    description: 'Strands catch and knot easily during washing, sleeping, or brushing.',
    contributingFactors: ['Dryness or rough ends', 'Curled/coiled patterns', 'Wind, tight friction, or overdue trims'],
    careGuidance: ['Detangle gently starting from the ends and working upward with conditioner slip.', 'Avoid aggressively ripping knots out while hair is dry and fragile.'],
    relevantCategories: ['Conditioner', 'Leave-in conditioner', 'Hair mask'],
    relevantIngredientGroups: ['conditioning-agents', 'emollients', 'silicones'],
    precautions: ['Use gentle wide-tooth tools or fingers on delicate curls/coils.'],
    limitations: ['Persistent knotting around split ends often responds best to a gentle trim alongside conditioning.'],
  },
  'Rough texture': {
    key: 'Rough texture',
    displayName: 'Rough texture',
    description: 'Hair feels coarse, straw-like, or uneven when gliding fingers along the length.',
    contributingFactors: ['Cuticle wear from heat or coloring', 'Dryness or lack of conditioning', 'Hard water or buildup'],
    careGuidance: ['Add regular conditioning and an occasional hydrating mask.', 'Reduce friction and high-heat styling where practical.'],
    relevantCategories: ['Conditioner', 'Hair mask', 'Leave-in conditioner', 'Serum'],
    relevantIngredientGroups: ['emollients', 'conditioning-agents', 'proteins', 'silicones'],
    precautions: ['Balance protein-rich cosmetic products with moisturizing conditioners so hair stays supple.'],
    limitations: ['Cosmetic products smooth the feel of the strand temporarily rather than changing natural follicle shape.'],
  },
  'Breakage appearance': {
    key: 'Breakage appearance',
    displayName: 'Breakage appearance',
    description: 'Noticeable short snapped hairs, frayed ends, or weakened lengths during combing or styling.',
    contributingFactors: ['Mechanical tension (tight styles, harsh brushing)', 'Repeated high heat or chemical lightening', 'Dryness reducing elasticity'],
    careGuidance: ['Handle damp hair gently and reduce tight elastic tension.', 'Minimize high heat and use gentle conditioning to add slip.'],
    relevantCategories: ['Conditioner', 'Hair mask', 'Leave-in conditioner'],
    relevantIngredientGroups: ['conditioning-agents', 'proteins', 'emollients'],
    precautions: ['Excessive shedding from the root or patchy thinning should be evaluated by a healthcare professional—not treated as cosmetic breakage.'],
    limitations: ['RadiantSkincare cannot diagnose hair loss, alopecia, or nutritional/medical causes of shedding.'],
  },
  'Split ends': {
    key: 'Split ends',
    displayName: 'Split ends',
    description: 'Splitting or fraying at the tips of hair strands caused by cumulative everyday wear.',
    contributingFactors: ['Cumulative friction over long lengths', 'Heat styling or chemical services', 'Dry ends'],
    careGuidance: ['Temporary smoothing serums or leave-ins can reduce friction and improve appearance.', 'Gentle trims remain the most reliable way to remove existing splits.'],
    relevantCategories: ['Leave-in conditioner', 'Serum', 'Hair oil'],
    relevantIngredientGroups: ['silicones', 'emollients', 'oils'],
    precautions: ['Do not expect any cosmetic product to permanently fuse split hair shafts back together.'],
    limitations: ['No product permanently "heals" split ends—cosmetic formulas only mask appearance and reduce further friction.'],
  },
  'Oily scalp appearance': {
    key: 'Oily scalp appearance',
    displayName: 'Oily scalp appearance',
    description: 'Roots look greasy or flat sooner than preferred after cleansing.',
    contributingFactors: ['Natural sebum levels', 'Sweat and humidity', 'Heavy conditioner applied directly onto roots', 'Over-layering oils or rich styling creams'],
    careGuidance: ['Massage shampoo gently into the scalp and rinse thoroughly.', 'Keep richer conditioners focused on mid-lengths and ends.'],
    relevantCategories: ['Shampoo', 'Scalp-care cosmetic products'],
    relevantIngredientGroups: ['cleansing-agents'],
    precautions: ['Avoid aggressive scrubbing, which can irritate the scalp.'],
    limitations: ['Cannot assess hormonal or dermatologic drivers of scalp oil production.'],
  },
  'Dry-feeling scalp': {
    key: 'Dry-feeling scalp',
    displayName: 'Dry-feeling scalp',
    description: 'Scalp feels tight, parched, or mildly uncomfortable—especially in cold or low-humidity conditions.',
    contributingFactors: ['Cold/dry weather or indoor heating', 'Harsh cleansing or very hot water', 'Sensitivity to fragranced or strong washes'],
    careGuidance: ['Choose gentle cleansing formulas and lukewarm water.', 'Patch test any cosmetic scalp-care product carefully.'],
    relevantCategories: ['Shampoo', 'Scalp-care cosmetic products'],
    relevantIngredientGroups: ['humectants', 'cleansing-agents', 'fragrance'],
    precautions: ['Persistent flaking, redness, bleeding, or severe itching warrants medical evaluation—cosmetic products do not treat scalp disease.'],
    limitations: ['Cannot distinguish simple cosmetic dryness from dandruff, seborrheic dermatitis, psoriasis, or eczema.'],
  },
  'Hair manageability': {
    key: 'Hair manageability',
    displayName: 'Hair manageability',
    description: 'Hair feels difficult to comb, style, or keep comfortable day to day.',
    contributingFactors: ['Dryness, tangling, or frizz', 'Heavy buildup weighing hair down', 'Mismatched product weights for strand thickness'],
    careGuidance: ['Match product weight (light vs rich) to strand thickness and porosity.', 'Keep routines simple: cleanse, condition, and one light styling/leave-in step if needed.'],
    relevantCategories: ['Conditioner', 'Leave-in conditioner', 'Styling products'],
    relevantIngredientGroups: ['conditioning-agents', 'emollients', 'humectants'],
    precautions: ['Add one new product at a time to identify what improves manageability.'],
    limitations: ['Manageability is subjective and influenced by haircut, climate, and styling tools.'],
  },
  'Curl definition': {
    key: 'Curl definition',
    displayName: 'Curl definition',
    description: 'Desire for waves, curls, or coils to group smoothly and hold their natural pattern with reduced puffiness.',
    contributingFactors: ['Dryness or friction', 'Heavy products stretching looser waves', 'Brushing curls when dry'],
    careGuidance: ['Apply lightweight leave-in or curl-care styling products on damp hair.', 'Let curls dry with minimal disruption and protect overnight from friction.'],
    relevantCategories: ['Curl-care products', 'Leave-in conditioner', 'Styling products', 'Conditioner'],
    relevantIngredientGroups: ['humectants', 'conditioning-agents', 'emollients'],
    precautions: ['Products cannot create a curl pattern your hair does not naturally have.'],
    limitations: ['Definition naturally softens with humidity, sleep, and days since wash.'],
  },
  'Lack of volume': {
    key: 'Lack of volume',
    displayName: 'Lack of volume',
    description: 'Hair appears flat or weighed down at the roots or overall.',
    contributingFactors: ['Fine strand thickness', 'Product buildup or heavy conditioners/oils near roots', 'Excess oil at the scalp'],
    careGuidance: ['Apply conditioner only from mid-lengths to ends.', 'Try lighter cleansing and minimal-weight styling layers.'],
    relevantCategories: ['Shampoo', 'Styling products', 'Conditioner'],
    relevantIngredientGroups: ['cleansing-agents', 'proteins'],
    precautions: ['Avoid very heavy oils or butters close to the scalp.'],
    limitations: ['Hair density and natural growth angle are largely genetic; cosmetics provide temporary lift only.'],
  },
  'Difficulty maintaining moisture': {
    key: 'Difficulty maintaining moisture',
    displayName: 'Difficulty maintaining moisture',
    description: 'Hair feels hydrated right after washing but turns dry or brittle again quickly.',
    contributingFactors: ['High porosity or heat/chemical wear', 'Very dry air or UV exposure', 'Skipping leave-in/sealing conditioning after washing'],
    careGuidance: ['Layer conditioner or a hair mask with an optional lightweight leave-in or sealing layer.', 'Cut back on frequent harsh washes and high heat.'],
    relevantCategories: ['Hair mask', 'Leave-in conditioner', 'Conditioner', 'Hair oil'],
    relevantIngredientGroups: ['humectants', 'emollients', 'oils', 'conditioning-agents'],
    precautions: ['Monitor for greasy buildup if layering oils on fine or low-porosity strands.'],
    limitations: ['Cosmetic moisture retention is temporary and refreshed through wash-day habits.'],
  },
  'Product buildup': {
    key: 'Product buildup',
    displayName: 'Product buildup',
    description: 'Hair feels coated, limp, waxy, or less responsive to conditioning due to accumulated styling residue, oils, or minerals.',
    contributingFactors: ['Frequent heavy oils, waxes, or styling layers', 'Gentle-only washing without occasional deeper cleansing', 'Low-porosity strands that coat easily'],
    careGuidance: ['Use an occasional gentle clarifying wash when hair feels coated.', 'Lighten styling layers and rinse conditioner thoroughly.'],
    relevantCategories: ['Shampoo', 'Scalp-care cosmetic products'],
    relevantIngredientGroups: ['cleansing-agents', 'silicones', 'oils'],
    precautions: ['Follow clarifying washes with conditioner so lengths remain comfortable.'],
    limitations: ['Buildup feel can resemble dry or weighed-down hair; observe how hair reacts after a thorough rinse.'],
  },
};

const SCALP_EDUCATION_TOPICS = [
  {
    id: 'understanding-scalp',
    title: 'Understanding scalp characteristics',
    summary: 'Your scalp is skin—its oiliness or sensitivity is separate from the dryness of your hair ends.',
    details: 'People can have an oily scalp alongside dry ends. Knowing your scalp comfort helps guide shampoo choice independently of conditioning products.',
  },
  {
    id: 'gentle-cleansing',
    title: 'Gentle cleansing',
    summary: 'Cleanse with lukewarm water and use fingertips (not sharp fingernails) to massage the scalp gently.',
    details: 'Rough scrubbing can irritate the scalp surface without cleaning better. Rinse thoroughly so shampoo residue does not remain.',
  },
  {
    id: 'shampoo-frequency',
    title: 'Shampoo frequency considerations',
    summary: 'There is no single wash schedule for everyone—comfort, sweat, oiliness, and styling habits all matter.',
    details: 'Oily or sweaty scalps often prefer more frequent gentle washing, while dry or coily routines may space washes out. Adjust based on how your scalp actually feels.',
  },
  {
    id: 'conditioner-basics',
    title: 'Conditioner application basics',
    summary: 'Most conditioners are best concentrated on mid-lengths and ends rather than directly on an oily scalp.',
    details: 'Applying heavy conditioner to the roots can weigh hair down or feel greasy sooner, whereas ends benefit most from slip and smoothing.',
  },
  {
    id: 'product-buildup-edu',
    title: 'Product buildup education',
    summary: 'Heavy styling creams, waxes, oils, and environmental grime can gradually coat the hair and scalp.',
    details: 'When hair feels limp, waxy, or unusually dull, a thorough rinse or occasional clarifying shampoo helps reset surface comfort.',
  },
  {
    id: 'cosmetic-scalp-habits',
    title: 'General cosmetic scalp-care habits',
    summary: 'Simple cleanliness, gentle brushing, protecting the scalp from harsh sun/heat, and keeping products light go a long way.',
    details: 'Avoid applying strong undiluted essential oils directly onto the scalp, as they can trigger stinging or contact irritation.',
  },
  {
    id: 'patch-test-hair',
    title: 'Product introduction and patch testing',
    summary: 'Introduce one new shampoo, scalp serum, or treatment at a time and consider patch testing first.',
    details: 'A small test on the inner forearm or behind the ear for 24–48 hours helps spot sensitivities before applying a product across your scalp.',
  },
  {
    id: 'scalp-vs-lengths',
    title: 'Distinguishing hair lengths from scalp needs',
    summary: 'Hair type does not automatically decide your scalp type—and your skin type does not decide your hair type.',
    details: 'Choose shampoo primarily for your scalp comfort and choose conditioner/masks/oils primarily for your hair lengths, porosity, and ends.',
  },
  {
    id: 'dandruff-education',
    title: 'About flaking & dandruff (educational only)',
    summary: 'Flaking can stem from simple dryness, product buildup, or common scalp conditions like dandruff—never diagnosed by a questionnaire or photo.',
    details:
      'RadiantSkincare does not diagnose dandruff, seborrheic dermatitis, psoriasis, fungal infections, or any scalp disease, and does not recommend prescription treatments. Ordinary cosmetic shampoos do not treat medical scalp conditions. If flaking, redness, itching, soreness, or discomfort is persistent, worsening, or severe, please consult a qualified dermatologist or healthcare professional.',
    isNonDiagnosticNotice: true,
  },
];

const HAIR_INGREDIENT_GROUPS = [
  {
    id: 'humectants',
    name: 'Humectants',
    examples: 'e.g., Glycerin, Panthenol, Aloe (general cosmetic examples)',
    cosmeticFunction: 'Help attract water to support soft, hydrated-feeling strands.',
    considerations: 'Work well in balanced humidity; in very dry or very humid air, some users notice frizz or crispness depending on the overall formula.',
    notUniversal: 'Presence alone does not guarantee hydration results or reveal ingredient concentration.',
  },
  {
    id: 'emollients',
    name: 'Emollients',
    examples: 'e.g., Fatty alcohols, esters, plant lipids (general cosmetic examples)',
    cosmeticFunction: 'Soften and smooth the outer hair surface, reducing friction and rough feel.',
    considerations: 'Texture weight varies widely from lightweight lotions to rich masks.',
    notUniversal: 'Fine or low-porosity hair may prefer lighter emollient formulas.',
  },
  {
    id: 'conditioning-agents',
    name: 'Conditioning Agents',
    examples: 'e.g., Cationic conditioners / polyquaterniums (general cosmetic examples)',
    cosmeticFunction: 'Reduce static and friction so wet and dry hair detangles more easily.',
    considerations: 'Key component of rinse-out conditioners, masks, and leave-ins.',
    notUniversal: 'Very heavy conditioning buildup can weigh down fine straight or wavy strands over time.',
  },
  {
    id: 'cleansing-agents',
    name: 'Cleansing Agents (Surfactants)',
    examples: 'e.g., Sulfate-free mild surfactants or deeper-cleansing surfactants',
    cosmeticFunction: 'Lift oil, sweat, dirt, and product buildup so water can rinse them away.',
    considerations: 'Formulation blend matters as much as any single surfactant name.',
    notUniversal: 'No single surfactant is universally "bad" or "best" for every scalp.',
  },
  {
    id: 'oils',
    name: 'Oils',
    examples: 'e.g., Lightweight plant oils or richer sealing oils',
    cosmeticFunction: 'Add slip, shine appearance, and help reduce surface moisture evaporation.',
    considerations: 'May feel heavy on fine, straight, or low-porosity hair, or irritate sensitive scalps if heavily fragranced.',
    notUniversal: 'Oils coat the strand surface; they do not hydrate like water-based humectants alone.',
  },
  {
    id: 'silicones',
    name: 'Silicones',
    examples: 'e.g., Dimethicone, Amodimethicone (general cosmetic examples)',
    cosmeticFunction: 'Form a smooth, lightweight film that boosts slip, shine, and frizz control.',
    considerations: 'Can help high-porosity or frizz-prone hair; some users avoid certain heavy silicones if they notice buildup with very mild shampoos.',
    notUniversal: 'Suitability depends on overall formula, wash routine, and personal preference.',
  },
  {
    id: 'proteins',
    name: 'Proteins',
    examples: 'e.g., Hydrolyzed silk, wheat, or rice proteins (general cosmetic examples)',
    cosmeticFunction: 'Temporarily condition and support the surface feel of weathered, color-treated, or fragile-feeling hair.',
    considerations: 'Often paired with moisturizing ingredients; overuse on already stiff hair can make strands feel brittle to some users.',
    notUniversal: 'Does not permanently rebuild internal hair bonds or guarantee reduced hair loss.',
  },
  {
    id: 'fragrance',
    name: 'Fragrance',
    examples: 'e.g., Parfum / essential oils (general cosmetic examples)',
    cosmeticFunction: 'Added solely for scent—provides no structural haircare benefit.',
    considerations: 'Common potential irritant for sensitive or reactive scalps. Check actual product labels (INCI) when seeking fragrance-free options.',
    notUniversal: 'RadiantSkincare cannot verify whether an external retail product is fragrance-free unless product data explicitly states it.',
  },
];

const HAIR_EDUCATION_DISCLAIMER =
  'Haircare education and recommendations are strictly cosmetic and informational. RadiantSkincare does not diagnose hair loss, alopecia, dandruff, fungal infections, or any scalp/medical condition, and does not guarantee hair growth, texture changes, or permanent porosity changes.';

module.exports = {
  HAIR_TYPE_GUIDE,
  POROSITY_GUIDE,
  SCALP_TYPE_GUIDE,
  HAIR_CONCERN_RULES,
  SCALP_EDUCATION_TOPICS,
  HAIR_INGREDIENT_GROUPS,
  HAIR_EDUCATION_DISCLAIMER,
};
