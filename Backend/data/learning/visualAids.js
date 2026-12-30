/**
 * Structured, accessible visual learning aids for RadiantSkincare lessons.
 * Strictly NON-VIDEO: diagrams, routine flows, ingredient comparison tables,
 * myth-vs-fact cards, and real-world educational scenarios.
 */

const VISUAL_AID_TEMPLATES = Object.freeze({
  'diagram-skin-barrier': {
    type: 'diagram',
    templateId: 'skin-barrier-layers',
    title: 'How the Skin Barrier Works (Stratum Corneum Model)',
    altText:
      'Accessible layered diagram of the skin barrier showing the brick-and-mortar model: flat corneocyte cells held together by ceramides, cholesterol, and fatty acids to slow water loss and buffer outside irritants.',
    caption:
      'Think of the outer barrier like bricks (corneocytes) and mortar (lipids). Gentle cleansing preserves the mortar; humectants and moisturizers reduce water escape.',
    callouts: [
      { label: 'Bricks (Corneocytes)', detail: 'Flat outer surface cells filled with natural moisturizing factors (NMF).' },
      { label: 'Mortar (Lipids)', detail: 'Ceramides, cholesterol, and fatty acids that slow moisture evaporation.' },
      { label: 'Surface Film', detail: 'Sweat, sebum, and gentle moisturizer help maintain supple comfort.' },
    ],
  },
  'diagram-hair-shaft': {
    type: 'diagram',
    templateId: 'hair-shaft-layers',
    title: 'Hair Shaft Structure: Cuticle, Cortex & Porosity',
    altText:
      'Cross-section diagram of a hair strand showing overlapping outer cuticle scales protecting the inner cortex, plus low, medium, and high porosity cuticle comparisons.',
    caption:
      'Conditioners, silicones, and oils smooth the outer cuticle layer to reduce friction, tangling, and humidity swelling.',
    callouts: [
      { label: 'Cuticle (Outer Layer)', detail: 'Overlapping shingle-like scales that govern shine, slip, and water uptake speed.' },
      { label: 'Cortex (Inner Core)', detail: 'Fibrous keratin structure responsible for strength, elasticity, and pigment.' },
      { label: 'Porosity Spectrum', detail: 'Tightly laid scales (low porosity) resist buildup; raised scales (high porosity) absorb and lose water quickly.' },
    ],
  },
  'flow-am-routine': {
    type: 'routine_flow',
    templateId: 'am-routine-flow',
    title: 'Balanced Morning (AM) Routine Flow',
    altText:
      'Four-step morning skincare flow diagram moving from gentle lukewarm cleanse to optional hydrating serum, moisturizer, and broad-spectrum SPF 30+ sunscreen.',
    steps: [
      { order: 1, title: 'Cleanse or Rinse', detail: 'Lukewarm water or mild non-stripping cleanser (20–30 sec).' },
      { order: 2, title: 'Optional Water-Based Serum', detail: 'Lightweight humectant or antioxidant layer if desired.' },
      { order: 3, title: 'Moisturizer', detail: 'Gel, lotion, or cream matched to comfort and weather.' },
      { order: 4, title: 'Broad-Spectrum SPF 30+', detail: 'Always the final skincare step before daylight exposure.' },
    ],
  },
  'flow-pm-routine': {
    type: 'routine_flow',
    templateId: 'pm-routine-flow',
    title: 'Calm Evening (PM) Routine Flow',
    altText:
      'Four-step evening skincare flow diagram showing sunscreen removal, gentle cleanse, optional paced treatment on dry nights, and comforting moisturizer.',
    steps: [
      { order: 1, title: 'Loosen SPF & Makeup', detail: 'Oil balm or gentle micellar step if wearing heavy layers.' },
      { order: 2, title: 'Gentle Cleanse', detail: 'Wash softly with fingertips and lukewarm water; pat dry.' },
      { order: 3, title: 'Optional Paced Active', detail: 'Introduce only one active (e.g., retinoid or acid) slowly on select nights.' },
      { order: 4, title: 'Barrier Moisturizer', detail: 'Replenish comfort and reduce overnight water loss.' },
    ],
  },
  'flow-wash-day': {
    type: 'routine_flow',
    templateId: 'wash-day-flow',
    title: 'Scalp-First Wash-Day Flow',
    altText:
      'Five-step wash-day flow diagram showing pre-detangle, scalp-focused shampoo cleansing, mid-length conditioning, gentle microfiber blot drying, and optional lightweight leave-in.',
    steps: [
      { order: 1, title: 'Pre-Wash Detangle', detail: 'Loosen sheds gently on dry or damp slip-coated strands.' },
      { order: 2, title: 'Cleanse the Scalp', detail: 'Massage shampoo gently at the roots with fingertips, not nails.' },
      { order: 3, title: 'Condition Lengths', detail: 'Apply conditioner mid-shaft to ends; rinse thoroughly.' },
      { order: 4, title: 'Blot, Don’t Rub', detail: 'Press water out softly using a microfiber towel or T-shirt.' },
      { order: 5, title: 'Seal or Style', detail: 'Apply leave-in or light serum while hair retains light dampness.' },
    ],
  },
  'flow-patch-test': {
    type: 'routine_flow',
    templateId: 'patch-test-timeline',
    title: 'Practical 72-Hour Consumer Patch-Test Timeline',
    altText:
      'Timeline flow showing small-area application on Day 0, checking for redness or itching at 24 hours, repeating on Day 2, and reviewing tolerance at 72 hours before full use.',
    steps: [
      { order: 1, title: 'Day 0 — Small Spot', detail: 'Apply a pea-sized amount to the inner forearm or behind the ear.' },
      { order: 2, title: '24 Hours — First Check', detail: 'Look for stinging, swelling, hives, or persistent itching.' },
      { order: 3, title: '48 Hours — Repeat Once', detail: 'If calm, reapply lightly to confirm short-term comfort.' },
      { order: 4, title: '72 Hours — Decide', detail: 'Proceed gradually if calm; discontinue immediately if discomfort appears.' },
    ],
  },
  'table-moisture-roles': {
    type: 'comparison_table',
    title: 'Humectants vs. Emollients vs. Occlusives',
    altText: 'Comparison table detailing how humectants attract water, emollients soften texture, and occlusives seal hydration.',
    columns: ['Category', 'Primary Role', 'Common Examples', 'Best Felt Benefit'],
    rows: [
      ['Humectants', 'Bind and attract water into upper layers', 'Glycerin, Hyaluronic Acid, Panthenol, Urea', 'Plump, lightweight hydration'],
      ['Emollients', 'Fill micro-gaps between dry surface cells', 'Squalane, Ceramides, Fatty Alcohols, Shea Esters', 'Smooth, soft, cushioned texture'],
      ['Occlusives', 'Form a breathable film slowing water loss', 'Petrolatum, Dimethicone, Beeswax, Mineral Oil', 'Long-lasting overnight seal'],
    ],
  },
  'table-exfoliants': {
    type: 'comparison_table',
    title: 'AHA vs. BHA vs. PHA Gentle Comparison',
    altText: 'Comparison table distinguishing water-soluble AHAs, oil-soluble BHA (salicylic acid), and larger-molecule PHAs.',
    columns: ['Acid Family', 'Solubility', 'Common Examples', 'Typical Cosmetic Notes'],
    rows: [
      ['AHA', 'Water-soluble', 'Glycolic, Lactic, Mandelic Acid', 'Surface smoothing; increases sun sensitivity — pair with SPF'],
      ['BHA', 'Oil-soluble', 'Salicylic Acid', 'Suited to oily/congested-feeling areas; start low frequency'],
      ['PHA', 'Water-soluble (larger molecule)', 'Gluconolactone, Lactobionic Acid', 'Often chosen for gentler feel alongside humectant benefits'],
    ],
  },
  'table-hair-porosity': {
    type: 'comparison_table',
    title: 'Low vs. Medium vs. High Hair Porosity Practical Care',
    altText: 'Comparison table summarizing absorption behavior, product texture preference, and care tips across low, medium, and high porosity hair.',
    columns: ['Porosity', 'Everyday Clue', 'Texture Preference', 'Practical Care Habit'],
    rows: [
      ['Low', 'Water beads initially; heavy oils sit on top', 'Lightweight gels, milks & water-based sprays', 'Warm water rinse & occasional clarifying wash'],
      ['Medium', 'Absorbs and holds moisture evenly', 'Balanced lotions, light creams & masks', 'Maintain gentle cleansing + regular conditioning'],
      ['High', 'Absorbs water fast, dries quickly or frizzes', 'Richer creams, leave-ins & smoothing silicones', 'Layer leave-in + seal lightly; minimize high heat'],
    ],
  },
  'table-sunscreen-filters': {
    type: 'comparison_table',
    title: 'Mineral vs. Organic (Chemical) UV Filters',
    altText: 'Comparison table comparing mineral UV filters like zinc oxide and titanium dioxide with organic chemical UV filters.',
    columns: ['Filter Group', 'Common Ingredients', 'Typical Feel', 'Key Label Reminder'],
    rows: [
      ['Mineral (Inorganic)', 'Zinc Oxide, Titanium Dioxide', 'Can feel thicker; may leave slight cast on deeper tones', 'Look for Broad-Spectrum SPF 30+ and water resistance if sweating'],
      ['Organic (Chemical)', 'Avobenzone, Homosalate, Tinosorb (region-dependent)', 'Often lighter, transparent finish', 'Apply generously 15 min before sun exposure; reapply per label'],
    ],
  },
  'table-hair-surfactants': {
    type: 'comparison_table',
    title: 'Shampoo Surfactant Strengths Compared',
    altText: 'Comparison table comparing strong anionic cleansing surfactants, milder amphoterics, and ultra-mild non-ionic cleansers.',
    columns: ['Surfactant Type', 'Example INCI Names', 'Cleansing Strength', 'When Helpful'],
    rows: [
      ['Strong Anionic', 'Sodium Lauryl Sulfate (SLS), SLES', 'High degreasing lift', 'Heavy buildup, oily scalps, occasional clarifying washes'],
      ['Mild Anionic / Sulfate-Free', 'Sodium Cocoyl Isethionate, Sodium Lauroyl Sarcosinate', 'Moderate, creamy lather', 'Frequent regular washing with balanced feel'],
      ['Amphoteric / Non-Ionic', 'Cocamidopropyl Betaine, Coco-Glucoside', 'Gentle secondary co-surfactant', 'Softens harshness and boosts mild foam stability'],
    ],
  },
  'table-compatibility-basics': {
    type: 'comparison_table',
    title: 'Beginner Active Layering Compatibility Guide',
    altText: 'Comparison table showing gentle pairs to combine versus high-intensity pairs best separated onto alternate routines.',
    columns: ['Pairing', 'Approach', 'Why It Helps'],
    rows: [
      ['Niacinamide + Hyaluronic Acid', 'Comfortably layer together', 'Supports hydration and calm feel with low irritation risk'],
      ['Ceramides + Retinoid', 'Comfortably buffer together', 'Helps offset dryness while pacing retinoid evenings'],
      ['Strong AHA/BHA + Retinoid', 'Alternate nights for beginners', 'Reduces stacked surface dryness and stinging risk'],
      ['Multiple Exfoliating Acids', 'Pick one per session', 'Avoids accidental over-exfoliation and tightness'],
    ],
  },
  'myths-skincare-core': {
    type: 'myth_vs_fact',
    title: 'Skincare Myths vs. Evidence-Aware Facts',
    altText: 'Side-by-side myth versus fact cards debunking squeaky-clean washing, pore hinges, and skipping sunscreen for oily skin.',
    items: [
      {
        myth: 'Squeaky-clean, tight skin means your cleanser worked better.',
        fact: 'Tightness usually signals stripped surface lipids. Clean skin should feel soft and comfortable after lukewarm rinsing.',
      },
      {
        myth: 'Hot water opens pores and ice water shuts them permanently.',
        fact: 'Pores do not have muscles to open or shut. Gentle oil/debris care can reduce their visible appearance without temperature shocks.',
      },
      {
        myth: 'Oily skin should skip moisturizer and sunscreen.',
        fact: 'Even oily skin loses water. Lightweight gel moisturizers and matte fluid SPFs protect comfort without heavy grease.',
      },
    ],
  },
  'myths-haircare-core': {
    type: 'myth_vs_fact',
    title: 'Haircare Myths vs. Evidence-Aware Facts',
    altText: 'Side-by-side myth versus fact cards addressing float tests, oil hydration, trimming speed, and silicone fearmongering.',
    items: [
      {
        myth: 'Hair oils directly hydrate parched strands with water.',
        fact: 'Oils contain no water; they soften and slow evaporation of water already added by rinsing or water-based leave-ins.',
      },
      {
        myth: 'Frequent trims make hair grow faster from the scalp.',
        fact: 'Growth happens at the follicle beneath the scalp; trims simply prevent split ends from traveling up and breaking off.',
      },
      {
        myth: 'Every silicone damages hair permanently.',
        fact: 'Cosmetic silicones like dimethicone or amodimethicone form smooth protective films that cut frizz and comb friction and wash out with proper cleansing.',
      },
    ],
  },
  'scenario-overexfoliation': {
    type: 'scenario',
    title: 'Real-World Scenario: Sudden Stinging After New Serums',
    altText: 'Step-by-step decision scenario for pausing multiple new actives and returning to a simple calm routine.',
    prompt:
      'Imagine starting a glycolic toner, a vitamin C serum, and a retinol night cream during the same week. By Friday, lukewarm water feels stingy and cheeks look flaky.',
    decisionSteps: [
      'Pause all three new strong actives immediately instead of adding another soothing acid.',
      'Return to a calm 3-step baseline: lukewarm mild cleanser, simple ceramide/glycerin moisturizer, and daytime SPF.',
      'Check if irritation subsides over 1–2 weeks; seek a qualified healthcare professional if pain, swelling, or persistent rash develops.',
      'When comfortable again, reintroduce only ONE item slowly while logging observations in your journal.',
    ],
  },
});

const COURSE_DEFAULT_VISUAL_AID = {
  'skincare-fundamentals': ['flow-am-routine', 'flow-pm-routine', 'myths-skincare-core'],
  'skin-structure-barrier': ['diagram-skin-barrier', 'table-moisture-roles'],
  'skin-types-classification': ['diagram-skin-barrier', 'myths-skincare-core'],
  'manual-skin-assessment-guide': ['diagram-skin-barrier', 'flow-am-routine'],
  'hydration-vs-oiliness': ['table-moisture-roles', 'diagram-skin-barrier'],
  'am-pm-skincare-routines': ['flow-am-routine', 'flow-pm-routine'],
  'sunscreen-and-concern-basics': ['table-sunscreen-filters', 'flow-am-routine'],
  'skincare-myths-vs-facts': ['myths-skincare-core', 'scenario-overexfoliation'],
  'haircare-fundamentals': ['flow-wash-day', 'myths-haircare-core'],
  'hair-structure-scalp-basics': ['diagram-hair-shaft', 'flow-wash-day'],
  'curl-patterns-texture-guide': ['diagram-hair-shaft', 'table-hair-porosity'],
  'thickness-density-porosity': ['table-hair-porosity', 'diagram-hair-shaft'],
  'scalp-tendencies-care': ['flow-wash-day', 'table-hair-surfactants'],
  'shampoo-conditioner-science': ['table-hair-surfactants', 'flow-wash-day'],
  'weekly-wash-day-planning': ['flow-wash-day', 'table-hair-porosity'],
  'masks-leaveins-frizz-care': ['table-hair-porosity', 'myths-haircare-core'],
  'haircare-myths-vs-facts': ['myths-haircare-core', 'table-hair-surfactants'],
  'haircare-ingredients-guide': ['table-hair-surfactants', 'diagram-hair-shaft'],
  'porosity-moisture-protein-balance': ['table-hair-porosity', 'diagram-hair-shaft'],
  'surfactants-and-cleansers': ['table-hair-surfactants', 'diagram-skin-barrier'],
  'humectants-hydration-science': ['table-moisture-roles', 'diagram-skin-barrier'],
  'emollients-and-occlusives': ['table-moisture-roles', 'diagram-skin-barrier'],
  'aha-bha-exfoliating-acids': ['table-exfoliants', 'scenario-overexfoliation'],
  'retinoids-cosmetic-guide': ['flow-pm-routine', 'table-compatibility-basics'],
  'preservatives-fragrance-layering': ['table-compatibility-basics', 'scenario-overexfoliation'],
  'ingredient-compatibility-matrix': ['table-compatibility-basics', 'table-exfoliants'],
  'sunscreen-labels-spf-guide': ['table-sunscreen-filters', 'flow-am-routine'],
  'comparing-products-effectively': ['table-moisture-roles', 'table-sunscreen-filters'],
  'three-step-routine-mastery': ['flow-am-routine', 'flow-pm-routine'],
  'am-pm-schedule-design': ['flow-am-routine', 'flow-pm-routine'],
  'product-layering-absorption': ['flow-am-routine', 'table-compatibility-basics'],
  'gradual-product-introduction': ['flow-patch-test', 'scenario-overexfoliation'],
  'cautious-patch-testing': ['flow-patch-test', 'scenario-overexfoliation'],
  'recognizing-irritation-discontinuation': ['scenario-overexfoliation', 'flow-patch-test'],
  'sun-uv-safety-literacy': ['table-sunscreen-filters', 'flow-am-routine'],
};

function getVisualAidForLesson(courseCode, academy, lessonIndex = 0, explicit = null) {
  if (explicit && typeof explicit === 'object') return explicit;
  const mapped = COURSE_DEFAULT_VISUAL_AID[courseCode];
  if (mapped && mapped[lessonIndex]) {
    return VISUAL_AID_TEMPLATES[mapped[lessonIndex]] || null;
  }
  if (lessonIndex === 0) {
    if (academy === 'haircare') return VISUAL_AID_TEMPLATES['diagram-hair-shaft'];
    if (academy === 'ingredients') return VISUAL_AID_TEMPLATES['table-moisture-roles'];
    if (academy === 'products') return VISUAL_AID_TEMPLATES['table-sunscreen-filters'];
    if (academy === 'routines') return VISUAL_AID_TEMPLATES['flow-am-routine'];
    if (academy === 'safety') return VISUAL_AID_TEMPLATES['flow-patch-test'];
    return VISUAL_AID_TEMPLATES['diagram-skin-barrier'];
  }
  if (lessonIndex === 2) {
    if (academy === 'haircare') return VISUAL_AID_TEMPLATES['myths-haircare-core'];
    if (academy === 'skincare') return VISUAL_AID_TEMPLATES['myths-skincare-core'];
    if (academy === 'ingredients') return VISUAL_AID_TEMPLATES['table-compatibility-basics'];
    if (academy === 'safety') return VISUAL_AID_TEMPLATES['scenario-overexfoliation'];
  }
  return null;
}

module.exports = {
  VISUAL_AID_TEMPLATES,
  COURSE_DEFAULT_VISUAL_AID,
  getVisualAidForLesson,
};
