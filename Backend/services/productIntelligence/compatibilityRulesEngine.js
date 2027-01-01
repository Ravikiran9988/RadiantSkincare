const { REVIEW_DATE, getIngredientRecordById } = require('./ingredientKnowledgeBase');
const { matchIngredientToken } = require('./ingredientAnalyzerService');

const COMPATIBILITY_LEVELS = {
  GENERALLY_COMPATIBLE: 'Generally compatible',
  USE_WITH_CARE: 'Use with care',
  POTENTIAL_IRRITATION: 'Potential irritation concern',
  INSUFFICIENT_INFO: 'Insufficient information',
};

/**
 * Maintainable, data-driven compatibility rule definitions.
 * Adding or updating rules requires editing only this list—no UI rewrites needed.
 */
const COMPATIBILITY_RULES = [
  // Generally compatible pairings
  {
    id: 'niacinamide-hyaluronic',
    pair: ['niacinamide', 'hyaluronic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'A humectant and barrier-supporting Vitamin B3 are widely formulated and layered together across gentle routines.',
    precautions: ['Patch test complete finished products if your skin is reactive.'],
    usageGuidance: 'Apply humectant serum onto slightly damp skin, followed by niacinamide (or a combined formula) and moisturizer.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'ceramides-hyaluronic',
    pair: ['ceramides', 'hyaluronic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Humectants attract surface water while ceramides support lipid barrier comfort—a common complementary pair.',
    precautions: [],
    usageGuidance: 'Layer hyaluronic acid before a ceramide moisturizer to help reduce moisture loss.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'niacinamide-ceramides',
    pair: ['niacinamide', 'ceramides'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Both support moisture-barrier comfort and are frequently paired in daily moisturizers and serums.',
    precautions: ['Watch for brief tingling only with very high niacinamide strengths on sensitive skin.'],
    usageGuidance: 'Safe for AM and/or PM routines per product label instructions.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'niacinamide-salicylic',
    pair: ['niacinamide', 'salicylic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Commonly paired in blemish- and pore-focused routines; niacinamide offers comforting balance alongside gentle BHA care.',
    precautions: ['Monitor for dryness if using salicylic acid frequently.'],
    usageGuidance: 'Apply per product labels; wear daily broad-spectrum sunscreen when using exfoliating acids.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'vitamin-c-tocopherol',
    pair: ['vitamin-c', 'tocopherol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Water-soluble Vitamin C and fat-soluble Vitamin E are classic complementary antioxidants in cosmetic serums.',
    precautions: ['Low-pH pure L-ascorbic acid blends may still sting sensitive skin.'],
    usageGuidance: 'Often applied in the AM before moisturizer and broad-spectrum sunscreen.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'vitamin-c-ferulic',
    pair: ['vitamin-c', 'ferulic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Ferulic acid is commonly used to support antioxidant stability alongside Vitamin C.',
    precautions: ['Store tightly capped away from direct light and heat.'],
    usageGuidance: 'Apply in the AM before moisturizer and sunscreen.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'glycerin-panthenol',
    pair: ['glycerin', 'panthenol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Two gentle humectants widely used together in both hydrating skincare and conditioning haircare.',
    precautions: [],
    usageGuidance: 'Suited for regular AM/PM skincare or rinse-out/leave-in hair formulas.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'dimethicone-btms',
    pair: ['dimethicone', 'behentrimonium-chloride'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Standard hair-conditioning pairing providing slip, static control, and smoother detangling.',
    precautions: ['Notice whether heavy layering builds up on fine or low-porosity hair over time.'],
    usageGuidance: 'Focus rinse-out conditioners mainly along mid-lengths and ends.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'ceramides-retinol',
    pair: ['ceramides', 'retinol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Barrier-supporting moisturizers with ceramides are commonly paired alongside retinol to improve skin comfort.',
    precautions: ['Introduce retinol slowly and wear daily morning sunscreen.'],
    usageGuidance: 'Apply ceramide moisturizer after retinol in the PM (or buffer before if skin is dry).',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'hyaluronic-retinol',
    pair: ['hyaluronic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Hydrating humectants help support comfort when introducing retinoids.',
    precautions: ['Avoid applying potent retinol directly onto wet skin if you experience extra stinging.'],
    usageGuidance: 'Let skin dry briefly if sensitive before applying retinol, then follow with moisturizer.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },

  // Use with care (order / frequency / sensitivity context matters)
  {
    id: 'vitamin-c-salicylic',
    pair: ['vitamin-c', 'salicylic-acid'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Both can operate at lower pH values; layering two separate active products in the same step may tingle or dry sensitive skin.',
    precautions: ['Depends heavily on concentration, derivative type (e.g. gentler Vitamin C derivatives), and personal tolerance.'],
    usageGuidance: 'Many users prefer Vitamin C in the AM and Salicylic Acid in the PM or on alternate days, paired with daily SPF.',
    sourceReference: 'RadiantSkincare ingredient intelligence & cosmetic practice (RS-062)',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'vitamin-c-niacinamide',
    pair: ['vitamin-c', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Generally usable together in modern stabilized formulas, though sensitive skin may occasionally notice temporary flushing with low-pH L-ascorbic acid layered immediately with high-strength niacinamide.',
    precautions: ['Not inherently harmful—individual comfort varies by pH and formulation.'],
    usageGuidance: 'Allow each layer to absorb briefly, or split between AM and PM if flushing occurs.',
    sourceReference: 'Cosmetic formulation stability guidance',
    evidenceLevel: 'limited_or_uncertain',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'retinol-niacinamide',
    pair: ['retinol', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Often tolerated well together, though starting both as new high-strength actives simultaneously makes irritation harder to attribute.',
    precautions: ['Introduce one new active at a time so you can monitor tolerance.'],
    usageGuidance: 'Apply niacinamide before retinol or use a combined product as directed, with daily AM sunscreen.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'azelaic-salicylic',
    pair: ['azelaic-acid', 'salicylic-acid'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Using two separate acid products together may increase dryness or tingling on dry or sensitive skin.',
    precautions: ['Monitor for peeling or tightness and scale back frequency if needed.'],
    usageGuidance: 'Often better introduced separately or alternated until skin comfort is established.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'glycolic-niacinamide',
    pair: ['glycolic-acid', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Many people tolerate niacinamide after glycolic acid, though sensitive skin can feel stinging when combining low-pH AHAs with stronger actives.',
    precautions: ['Always pair AHAs with daily broad-spectrum sunscreen.'],
    usageGuidance: 'Space active layers or alternate nights if stinging appears.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'sls-hydrolyzed-protein',
    pair: ['sodium-lauryl-sulfate', 'hydrolyzed-protein'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Strong cleansing surfactants may leave porous or brittle strands feeling dry; pairing protein masks with gentle conditioning balances feel.',
    precautions: ['Follow clarifying washes with a moisturizing conditioner.'],
    usageGuidance: 'Keep SLS/clarifying washes occasional if hair feels dry or rough.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },

  // Potential irritation concern (stacking strong actives)
  {
    id: 'salicylic-retinol',
    pair: ['salicylic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Stacking BHA exfoliation with retinol in the same evening increases the likelihood of dryness, flaking, and barrier irritation.',
    precautions: ['Formulation strength and skin experience matter—some adapted users alternate carefully without issue.'],
    usageGuidance: 'Consider alternating evenings (e.g., BHA one night, retinol another) and prioritize moisturizer + daily AM sunscreen.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'glycolic-retinol',
    pair: ['glycolic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Combining a small-molecule AHA with retinol in one routine step raises irritation and over-exfoliation risk.',
    precautions: ['Avoid layering both simultaneously if your skin is dry, sensitive, or new to actives.'],
    usageGuidance: 'Alternate nights and pair with gentle moisturizing and daily AM broad-spectrum sunscreen.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'lactic-retinol',
    pair: ['lactic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Even gentler AHAs like lactic acid can add irritation when stacked with retinol in the same evening.',
    precautions: ['Monitor for redness, tightness, or peeling.'],
    usageGuidance: 'Use on separate evenings rather than layering in the same step.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'salicylic-glycolic',
    pair: ['salicylic-acid', 'glycolic-acid'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Layering separate BHA and AHA exfoliants in the same routine may over-exfoliate unless professionally formulated together as a single product.',
    precautions: ['Single pre-formulated AHA/BHA blends are tested as a whole; stacking separate bottles carries higher irritation risk.'],
    usageGuidance: 'If using separate products, alternate nights and always apply AM sunscreen.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'vitamin-c-benzoyl-peroxide',
    pair: ['vitamin-c', 'benzoyl-peroxide'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Benzoyl peroxide is an oxidizing agent that may reduce stability of pure Vitamin C and increase dryness/irritation when layered together.',
    precautions: ['Benzoyl peroxide can also bleach colored fabrics.'],
    usageGuidance: 'Typically separated into Vitamin C in the AM and Benzoyl Peroxide in the PM.',
    sourceReference: 'General cosmetic stability & irritation guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'benzoyl-peroxide-retinol',
    pair: ['benzoyl-peroxide', 'retinol'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Both are strong cosmetic actives that can cause compounding dryness, peeling, or irritation when used together in the same step.',
    precautions: ['Some specific stabilized prescription combos exist under medical supervision, which is outside this cosmetic platform.'],
    usageGuidance: 'Keep separate (e.g., alternating evenings) unless directed otherwise by a qualified dermatologist.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  // Expanded skincare, retinoid, peptide, Vitamin C derivative & haircare/scalp rules
  {
    id: 'niacinamide-benzoyl-peroxide',
    pair: ['niacinamide', 'benzoyl-peroxide'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Niacinamide is commonly layered alongside benzoyl peroxide routines to help support moisture-barrier comfort against dryness.',
    precautions: ['Watch for dryness from benzoyl peroxide and moisturize thoroughly.'],
    usageGuidance: 'Apply niacinamide serum or moisturizer before/after benzoyl peroxide per product labels.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'supported_by_research',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'ceramides-azelaic',
    pair: ['ceramides', 'azelaic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Barrier-supporting ceramides pair comfortably with azelaic acid to reduce dryness or tingling feel.',
    precautions: ['Wear daily broad-spectrum sunscreen in morning routines.'],
    usageGuidance: 'Apply azelaic acid followed by a ceramide moisturizer.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'bakuchiol-niacinamide',
    pair: ['bakuchiol', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Gentle pairing frequently found together in everyday tone- and texture-comfort routines.',
    precautions: ['Patch test complete products if sensitive to botanical extracts.'],
    usageGuidance: 'Suited for AM or PM routines per product label instructions.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'supported_by_research',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'bakuchiol-retinol',
    pair: ['bakuchiol', 'retinol'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Sometimes formulated together in one stabilized product, though layering two separate smoothing actives can still irritate beginners.',
    precautions: ['Tolerance depends on concentration and frequency; start gradually.'],
    usageGuidance: 'If using separate bottles, alternate evenings or choose one primary PM active.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'limited_or_uncertain',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'sap-niacinamide',
    pair: ['sodium-ascorbyl-phosphate', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Sodium ascorbyl phosphate operates near neutral pH and pairs smoothly with niacinamide in stabilized serums.',
    precautions: ['Still patch test complete finished formulas on reactive skin.'],
    usageGuidance: 'Apply in the AM before moisturizer and sunscreen.',
    sourceReference: 'General cosmetic formulation stability practice',
    evidenceLevel: 'supported_by_research',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'copper-peptides-vitamin-c',
    pair: ['copper-peptides', 'vitamin-c'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Low-pH pure L-ascorbic acid may reduce copper peptide stability in the same immediate layer, though individual formulations vary.',
    precautions: ['Not harmful—primarily a cosmetic stability consideration rather than a universal ban.'],
    usageGuidance: 'Consider using Vitamin C in the AM and copper peptides in the PM (or alternating days).',
    sourceReference: 'Cosmetic formulation stability guidance',
    evidenceLevel: 'limited_or_uncertain',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'copper-peptides-glycolic',
    pair: ['copper-peptides', 'glycolic-acid'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Direct low-pH exfoliating acids applied immediately with copper peptides may affect peptide comfort and stability.',
    precautions: ['Tolerance and stability depend on finished-product pH and timing.'],
    usageGuidance: 'Use on alternate evenings or separate morning/evening steps.',
    sourceReference: 'Cosmetic formulation stability guidance',
    evidenceLevel: 'limited_or_uncertain',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'mandelic-retinol',
    pair: ['mandelic-acid', 'retinol'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Mandelic acid is a gentler larger-molecule AHA, yet combining it in the same evening with retinol can increase dryness.',
    precautions: ['Monitor for tightness or flaking and always wear AM sunscreen.'],
    usageGuidance: 'Alternate nights until tolerance is established.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'supported_by_research',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'retinal-glycolic',
    pair: ['retinaldehyde', 'glycolic-acid'],
    classification: COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION,
    explanation: 'Layering potent retinaldehyde with low-pH glycolic acid in the same evening significantly increases dryness and irritation risk.',
    precautions: ['Avoid combining separate bottles in one step, especially when sensitive or starting out.'],
    usageGuidance: 'Separate onto alternate evenings and prioritize gentle moisturizer + daily AM SPF.',
    sourceReference: 'General cosmetic active-layering guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'retinal-ceramides',
    pair: ['retinaldehyde', 'ceramides'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Ceramide-rich moisturizers help support barrier comfort when introducing retinaldehyde.',
    precautions: ['Start slowly (1–2 nights/week) and pair with AM broad-spectrum sunscreen.'],
    usageGuidance: 'Apply moisturizer after retinaldehyde (or buffer underneath if dry).',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'gluconolactone-retinol',
    pair: ['gluconolactone', 'retinol'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Gluconolactone is milder than AHAs/BHAs, though combining any exfoliating acid with retinol may still tingle sensitive skin.',
    precautions: ['Introduce one product at a time so reactions are easy to track.'],
    usageGuidance: 'Alternate nights when beginning, or pair with barrier-supporting moisturizer.',
    sourceReference: 'General cosmetic skincare practice',
    evidenceLevel: 'supported_by_research',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'urea-lactic',
    pair: ['urea', 'lactic-acid'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Low-% urea pairs gently with lactic acid in smoothing body lotions, while high-% combinations can sting sensitive or facial skin.',
    precautions: ['Follow area-specific labeling (body vs face) and wear SPF on exposed areas.'],
    usageGuidance: 'Reserve stronger blends for rough body skin unless formulated specifically for facial use.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'supported_by_research',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'btms-dimethicone',
    pair: ['behentrimonium-methosulfate', 'dimethicone'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Classic hair-conditioning pair delivering high slip, frizz control, and softer detangling without harsh surfactant stripping.',
    precautions: ['Clarify periodically only if buildup makes fine or low-porosity hair feel heavy.'],
    usageGuidance: 'Focus along mid-lengths and ends.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'amodimethicone-coco-glucoside',
    pair: ['amodimethicone', 'coco-glucoside'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Gentle surfactant cleansing combined with targeted amodimethicone conditioning balances freshness and cuticle smoothness.',
    precautions: ['Notice if buildup appears over time on very fine hair—adjust clarifying cadence if needed.'],
    usageGuidance: 'Shampoo scalp; apply amodimethicone conditioner mainly to lengths/ends.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'hydrolyzed-keratin-glycerin',
    pair: ['hydrolyzed-keratin', 'glycerin'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Balancing protein film-formers with humectants helps keep conditioned hair feeling soft rather than stiff.',
    precautions: ['In very high humidity, adjust heavy humectant styling layers based on frizz preference.'],
    usageGuidance: 'Ideal in rinse-out masks and leave-in conditioners for porous or weathered lengths.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'coconut-oil-sles',
    pair: ['coconut-oil', 'sodium-laureth-sulfate'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Using a pre-wash oil (like coconut oil) before a thorough SLES shampoo helps protect dry ends from feeling stripped.',
    precautions: ['Adjust wash frequency so scalp stays clean without over-drying curls/coils.'],
    usageGuidance: 'Apply oil sparingly to dry lengths before washing scalp with shampoo.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'supported_by_research',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'rosemary-peppermint',
    pair: ['rosemary-extract', 'peppermint-oil'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Both aromatic botanicals are frequently combined in scalp tonics, though concentrated essential-oil blends can sting reactive scalps.',
    precautions: ['Never apply undiluted essential oils directly to the scalp; tingling does not guarantee hair growth.'],
    usageGuidance: 'Patch test diluted leave-on scalp products carefully.',
    sourceReference: 'General cosmetic scalp-care safety education',
    evidenceLevel: 'limited_or_uncertain',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'fragrance-alcohol-denat',
    pair: ['fragrance-parfum', 'alcohol-denat'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Combining volatile denatured alcohol with added fragrance may increase stinging or dryness on sensitive skin or dry scalps.',
    precautions: ['Check overall formula feel; users with fragrance sensitivities often choose fragrance-free options.'],
    usageGuidance: 'Patch test before applying regularly on reactive or freshly cleansed areas.',
    sourceReference: 'General dermatologic cosmetic comfort guidance',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  // Expanded skincare & haircare pairings (RAG / Ingredient Intelligence expansion)
  {
    id: 'azelaic-niacinamide',
    pair: ['azelaic-acid', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Both support more even-looking tone and calm-feeling skin comfort; commonly combined in gentle uneven-tone routines.',
    precautions: ['Higher-strength azelaic formulas may briefly tingle when first introduced.'],
    usageGuidance: 'Apply per product labels and pair with daily broad-spectrum sunscreen.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'ceramides-panthenol',
    pair: ['ceramides', 'panthenol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Panthenol attracts surface hydration while ceramides help reinforce the outer lipid barrier—ideal for dry or wind-stressed skin.',
    precautions: [],
    usageGuidance: 'Suitable for AM and PM routines across most skin types.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'glycerin-hyaluronic',
    pair: ['glycerin', 'hyaluronic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Two complementary humectants frequently paired together to bind water across the outermost layer of skin.',
    precautions: ['In very dry air, seal humectant layers under a moisturizer containing emollients or occlusives.'],
    usageGuidance: 'Layer onto slightly damp skin before cream or lotion.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'panthenol-salicylic',
    pair: ['panthenol', 'salicylic-acid'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Panthenol helps cushion surface comfort alongside oil-soluble BHA cleansing or leave-on care.',
    precautions: ['Still monitor dryness if applying salicylic acid daily on sensitive skin.'],
    usageGuidance: 'Use BHA as directed on the label, followed by comforting hydration.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'urea-ceramides',
    pair: ['urea', 'ceramides'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Low-to-moderate cosmetic urea pairs smoothly with ceramides to soften rough, dry-feeling areas and support moisture retention.',
    precautions: ['Higher-strength exfoliating urea can sting freshly shaved or cracked skin.'],
    usageGuidance: 'Apply to slightly damp skin after cleansing.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'tranexamic-niacinamide',
    pair: ['tranexamic-acid', 'niacinamide'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Frequently combined in cosmetic brightening serums targeting the look of uneven tone and lingering surface marks.',
    precautions: ['Consistent daily UV protection is critical for visible tone goals.'],
    usageGuidance: 'Suitable for AM or PM per product directions.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'supported_by_research',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'alpha-arbutin-vitamin-c',
    pair: ['alpha-arbutin', 'vitamin-c'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Often layered together in cosmetic routines aimed at brighter, more uniform-looking skin tone.',
    precautions: ['Patch test low-pH pure Vitamin C blends if skin is reactive.'],
    usageGuidance: 'Commonly used in the morning under moisturizer and broad-spectrum sunscreen.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'squalane-retinol',
    pair: ['squalane', 'retinol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Lightweight emollient squalane buffers surface dryness and flaking commonly noticed when starting cosmetic retinoids.',
    precautions: ['Introduce retinol slowly at night and wear daily broad-spectrum sunscreen.'],
    usageGuidance: 'Apply squalane moisturizer before or after retinol depending on tolerance.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'shea-butter-dimethicone',
    pair: ['shea-butter', 'dimethicone'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'Combines rich botanical emollients with silky film-forming slip for very dry body skin or coarse, curly hair lengths.',
    precautions: ['May feel heavy on fine, low-porosity hair or very oily facial skin.'],
    usageGuidance: 'Focus on dry skin patches or mid-lengths and ends of hair.',
    sourceReference: 'General cosmetic formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'argan-oil-amodimethicone',
    pair: ['argan-oil', 'amodimethicone'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'A common hair-serum pairing: argan oil softens shine while amodimethicone targets rougher cuticle spots with lightweight slip.',
    precautions: ['Use drops sparingly on fine hair and clarify periodically if buildup appears.'],
    usageGuidance: 'Smooth over damp or dry mid-lengths and ends.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'cocamidopropyl-betaine-panthenol',
    pair: ['cocamidopropyl-betaine', 'panthenol'],
    classification: COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE,
    explanation: 'A mild amphoteric co-surfactant paired with humectant panthenol supports comfortable, less-stripping scalp cleansing.',
    precautions: ['Users with rare cocamidopropyl betaine contact sensitivity should check labels carefully.'],
    usageGuidance: 'Massage gently into wet scalp and rinse thoroughly.',
    sourceReference: 'General haircare formulation practice',
    evidenceLevel: 'established_cosmetic',
    lastReviewedAt: REVIEW_DATE,
  },
  {
    id: 'piroctone-olamine-salicylic',
    pair: ['piroctone-olamine', 'salicylic-acid'],
    classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
    explanation: 'Both appear in scalp-care shampoos for visible flaking and buildup, though frequent double-use can dry sensitive scalps.',
    precautions: ['Avoid layering multiple flake-control shampoos on the same day unless advised; persistent severe flaking needs medical review.'],
    usageGuidance: 'Follow label contact times and rinse well before conditioning lengths.',
    sourceReference: 'General cosmetic scalp-care guidance',
    evidenceLevel: 'common_practice',
    lastReviewedAt: REVIEW_DATE,
  },
];

function findRuleForPair(idA, idB) {
  return (
    COMPATIBILITY_RULES.find(
      (rule) =>
        (rule.pair[0] === idA && rule.pair[1] === idB) ||
        (rule.pair[0] === idB && rule.pair[1] === idA)
    ) || null
  );
}

/**
 * Evaluates all pairwise combinations among 2–12 supplied ingredients.
 * Never presents results as medical safety assessments.
 */
function checkIngredientsCompatibility(rawIngredients = [], { userExclusions = [], isSensitive = false } = {}) {
  const inputList = Array.isArray(rawIngredients)
    ? rawIngredients
    : typeof rawIngredients === 'string'
      ? rawIngredients.split(/[,\n;]+/)
      : [];

  const cleaned = [...new Set(inputList.map((s) => String(s || '').trim()).filter(Boolean))].slice(0, 12);
  if (cleaned.length < 2) {
    return {
      valid: false,
      error: 'Provide at least 2 ingredient names to check compatibility (up to 12).',
    };
  }

  const resolved = cleaned.map((raw) => matchIngredientToken(raw));
  const recognized = [];
  const unresolved = [];
  const seenIds = new Set();

  for (const item of resolved) {
    if (!item) continue;
    if (item.status === 'recognized') {
      if (!seenIds.has(item.ingredient.id)) {
        seenIds.add(item.ingredient.id);
        recognized.push(item.ingredient);
      }
    } else {
      unresolved.push({ rawInput: item.rawInput, status: item.status, reason: item.reason });
    }
  }

  const exclusionsNorm = (Array.isArray(userExclusions) ? userExclusions : [])
    .map((s) => String(s || '').trim().toLowerCase())
    .filter(Boolean);
  const sensitivityAlerts = [];
  for (const ing of recognized) {
    for (const ex of exclusionsNorm) {
      if (
        ing.name.toLowerCase().includes(ex) ||
        (ing.aliases || []).some((a) => a.toLowerCase().includes(ex))
      ) {
        sensitivityAlerts.push(`Matches your recorded exclusion/sensitivity: "${ex}" (${ing.name}).`);
      }
    }
  }

  const pairResults = [];
  for (let i = 0; i < recognized.length; i += 1) {
    for (let j = i + 1; j < recognized.length; j += 1) {
      const a = recognized[i];
      const b = recognized[j];
      const rule = findRuleForPair(a.id, b.id);

      if (rule) {
        let classification = rule.classification;
        const precautions = [...rule.precautions];
        if (
          isSensitive &&
          classification === COMPATIBILITY_LEVELS.USE_WITH_CARE &&
          (a.requiresCautionForSensitive || b.requiresCautionForSensitive)
        ) {
          precautions.unshift('Because sensitivity was noted, introduce these gradually and consider alternating days.');
        }
        pairResults.push({
          ingredients: [a.name, b.name],
          ingredientIds: [a.id, b.id],
          ruleId: rule.id,
          classification,
          explanation: rule.explanation,
          precautions,
          usageGuidance: rule.usageGuidance,
          sourceReference: rule.sourceReference,
          evidenceLevel: rule.evidenceLevel,
          lastReviewedAt: rule.lastReviewedAt,
        });
      } else if (a.isExfoliatingOrStrongActive && b.isExfoliatingOrStrongActive) {
        pairResults.push({
          ingredients: [a.name, b.name],
          ingredientIds: [a.id, b.id],
          ruleId: null,
          classification: COMPATIBILITY_LEVELS.USE_WITH_CARE,
          explanation:
            'No specific pairwise rule is recorded, but both are stronger cosmetic actives. Irritation potential depends on concentration, formulation pH, and how often they are used.',
          precautions: ['Introduce separately and avoid stacking both immediately if sensitive or new to actives.'],
          usageGuidance: 'Consider using on alternate evenings or separate AM/PM routines if unsure.',
          sourceReference: 'General cosmetic active-layering caution',
          evidenceLevel: 'common_practice',
          lastReviewedAt: REVIEW_DATE,
        });
      } else {
        pairResults.push({
          ingredients: [a.name, b.name],
          ingredientIds: [a.id, b.id],
          ruleId: null,
          classification: COMPATIBILITY_LEVELS.INSUFFICIENT_INFO,
          explanation:
            'No specific compatibility rule is recorded for this exact pair. Many gentle cosmetic ingredients are formulated together safely, though finished-product formulation matters.',
          precautions: ['Follow finished product label directions and patch test when combining new products.'],
          usageGuidance: 'Insufficient curated pairing evidence to make a definitive statement.',
          sourceReference: 'Curated rule set coverage boundary',
          evidenceLevel: 'limited_or_uncertain',
          lastReviewedAt: REVIEW_DATE,
        });
      }
    }
  }

  let overallSummary = COMPATIBILITY_LEVELS.INSUFFICIENT_INFO;
  if (pairResults.some((p) => p.classification === COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION)) {
    overallSummary = COMPATIBILITY_LEVELS.POTENTIAL_IRRITATION;
  } else if (pairResults.some((p) => p.classification === COMPATIBILITY_LEVELS.USE_WITH_CARE)) {
    overallSummary = COMPATIBILITY_LEVELS.USE_WITH_CARE;
  } else if (
    pairResults.length > 0 &&
    pairResults.every((p) => p.classification === COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE) &&
    unresolved.length === 0
  ) {
    overallSummary = COMPATIBILITY_LEVELS.GENERALLY_COMPATIBLE;
  }

  const redundantActiveWarnings = [];
  const strongActives = recognized.filter((ing) => ing.isExfoliatingOrStrongActive);
  if (strongActives.length >= 2) {
    redundantActiveWarnings.push(
      `Multiple strong or exfoliating actives detected (${strongActives.map((a) => a.name).join(', ')}). Stacking them in the same routine may increase dryness or overlap unnecessarily—consider spacing them across alternate days or AM/PM.`
    );
  }

  return {
    valid: true,
    overallSummary,
    ingredientsEvaluated: recognized.map((ing) => ({
      id: ing.id,
      name: ing.name,
      category: ing.category,
    })),
    unresolvedIngredients: unresolved,
    sensitivityAlerts: [...new Set(sensitivityAlerts)],
    redundantActiveWarnings,
    pairResults,
    notices: [
      'Compatibility guidance is educational cosmetic information—not a medical safety assessment.',
      'Real-world tolerance depends on concentration, finished formulation pH, usage frequency, skin/scalp sensitivity, and individual context.',
    ],
    disclaimer:
      'For persistent irritation, allergic reactions, or prescription product combinations, consult a qualified dermatologist or healthcare professional.',
  };
}

function getCompatibilityRulesCatalog() {
  return COMPATIBILITY_RULES.map((rule) => ({
    ...rule,
    ingredientNames: rule.pair.map((id) => getIngredientRecordById(id)?.name || id),
  }));
}

module.exports = {
  COMPATIBILITY_LEVELS,
  COMPATIBILITY_RULES,
  checkIngredientsCompatibility,
  getCompatibilityRulesCatalog,
};
