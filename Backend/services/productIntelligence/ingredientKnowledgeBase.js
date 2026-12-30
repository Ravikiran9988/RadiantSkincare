const {
  INGREDIENT_KNOWLEDGE: EXISTING_SKIN_INGREDIENTS,
} = require('../recommendations/ingredientKnowledge');
const {
  REVIEW_DATE,
  EVIDENCE_LEVELS,
  EVIDENCE_LEVEL_META,
  buildSources,
  makeIngredient,
} = require('./data/ingredientSchemaHelpers');
const { SKINCARE_AND_FORMULATION_INGREDIENTS } = require('./data/skincareIngredients');
const { HAIRCARE_AND_SCALP_INGREDIENTS } = require('./data/haircareIngredients');
const { ADDITIONAL_COSMETIC_INGREDIENTS } = require('./data/additionalCosmeticIngredients');

// Map legacy Task 03A categories to approachable, beginner-friendly canonical categories
const CATEGORY_MAP = {
  niacinamide: 'Moisturizing and barrier-supporting ingredients',
  'salicylic-acid': 'Exfoliating ingredients',
  'hyaluronic-acid': 'Hydrating ingredients',
  ceramides: 'Moisturizing and barrier-supporting ingredients',
  'vitamin-c': 'Antioxidants',
  glycerin: 'Hydrating ingredients',
  panthenol: 'Hydrating ingredients',
  squalane: 'Moisturizing and barrier-supporting ingredients',
  'centella-asiatica': 'Soothing ingredients',
  'azelaic-acid': 'Exfoliating ingredients',
  'glycolic-acid': 'Exfoliating ingredients',
  'lactic-acid': 'Exfoliating ingredients',
  'mandelic-acid': 'Exfoliating ingredients',
  pha: 'Exfoliating ingredients',
  retinol: 'Retinoids and related ingredients',
  bakuchiol: 'Retinoids and related ingredients',
  peptides: 'Moisturizing and barrier-supporting ingredients',
  'alpha-arbutin': 'Brightening ingredients',
  'tranexamic-acid': 'Brightening ingredients',
  'licorice-root': 'Soothing ingredients',
  'colloidal-oatmeal': 'Soothing ingredients',
  allantoin: 'Soothing ingredients',
  'aloe-vera': 'Hydrating ingredients',
  zinc: 'Soothing ingredients',
  'benzoyl-peroxide': 'Exfoliating ingredients',
  'tea-tree': 'Scalp-care ingredients',
  'shea-butter': 'Moisturizing and barrier-supporting ingredients',
  'cholesterol-fatty-acids': 'Moisturizing and barrier-supporting ingredients',
  'green-tea': 'Antioxidants',
  kaolin: 'Preservatives and formulation ingredients',
  urea: 'Hydrating ingredients',
  'beta-glucan': 'Hydrating ingredients',
  sulfur: 'Scalp-care ingredients',
  'mineral-uv-filters': 'Sunscreen filters',
};

const BOTH_DOMAIN_IDS = new Set([
  'glycerin',
  'panthenol',
  'hyaluronic-acid',
  'aloe-vera',
  'squalane',
  'shea-butter',
  'salicylic-acid',
  'niacinamide',
  'tea-tree',
  'colloidal-oatmeal',
  'allantoin',
  'green-tea',
  'urea',
  'beta-glucan',
  'peptides',
  'sulfur',
]);

// Remove aliases that now belong to their own distinct canonical ingredient records
// so we eliminate multi-ingredient collapsing and keep alias matching collision-free.
const STRIPPED_ALIASES_BY_ID = {
  'hyaluronic-acid': new Set(['sodium hyaluronate']),
  'vitamin-c': new Set(['sodium ascorbyl phosphate', 'ethyl ascorbic']),
  'centella-asiatica': new Set(['madecassoside']),
  'mineral-uv-filters': new Set(['zinc oxide', 'titanium dioxide']),
  'cholesterol-fatty-acids': new Set(['cholesterol']),
  pha: new Set(['gluconolactone', 'lactobionic acid']),
  retinol: new Set(['retinaldehyde']),
  'colloidal-oatmeal': new Set(['oat extract']),
  zinc: new Set(['zinc pca']),
  peptides: new Set(['copper peptides', 'matrixyl']),
  dimethicone: new Set(['amodimethicone', 'cyclopentasiloxane']),
  'behentrimonium-chloride': new Set(['behentrimonium methosulfate', 'btms']),
  'argan-oil': new Set(['jojoba oil', 'simmondsia chinensis seed oil', 'rosehip seed oil']),
  'hydrolyzed-protein': new Set([
    'hydrolyzed keratin',
    'hydrolyzed wheat protein',
    'hydrolyzed rice protein',
    'hydrolyzed silk',
    'hydrolyzed soy protein',
  ]),
  polyquaternium: new Set(['polyquaternium-7', 'polyquaternium-10', 'polyquaternium-11']),
  'fragrance-parfum': new Set(['linalool', 'limonene', 'citronellol', 'geraniol']),
};

const INCI_OVERRIDE_BY_ID = {
  'vitamin-c': 'Ascorbic Acid',
  'centella-asiatica': 'Centella Asiatica Extract',
  'licorice-root': 'Glycyrrhiza Glabra Root Extract',
  'colloidal-oatmeal': 'Avena Sativa Kernel Flour',
  'aloe-vera': 'Aloe Barbadensis Leaf Juice',
  'tea-tree': 'Melaleuca Alternifolia Leaf Oil',
  'shea-butter': 'Butyrospermum Parkii Butter',
  'green-tea': 'Camellia Sinensis Leaf Extract',
  'cholesterol-fatty-acids': 'Cholesterol / Fatty Acids (Lipid Blend)',
  'mineral-uv-filters': 'Mineral UV Filter Blend (Overview)',
  zinc: 'Zinc (General Mineral)',
  'argan-oil': 'Argania Spinosa Kernel Oil',
  'cetyl-stearyl-alcohol': 'Cetearyl Alcohol',
  'behentrimonium-chloride': 'Behentrimonium Chloride',
  'alcohol-denat': 'Alcohol Denat.',
  'fragrance-parfum': 'Parfum (Fragrance)',
  'hydrolyzed-protein': 'Hydrolyzed Protein (General Group)',
  polyquaternium: 'Polyquaternium (General Family)',
  peptides: 'Peptide Complex (General Group)',
  pha: 'Polyhydroxy Acid (General Group)',
};

const COSMETIC_FUNCTIONS_BY_ID = {
  niacinamide: ['Skin conditioning', 'Barrier support', 'Tone-evening cosmetic support'],
  'salicylic-acid': ['Exfoliant', 'Skin conditioning', 'Scalp care'],
  'hyaluronic-acid': ['Humectant', 'Skin conditioning', 'Hair conditioning'],
  ceramides: ['Skin conditioning', 'Barrier support'],
  'vitamin-c': ['Antioxidant', 'Skin brightening'],
  glycerin: ['Humectant', 'Solvent', 'Skin conditioning', 'Hair conditioning'],
  panthenol: ['Humectant', 'Soothing', 'Hair conditioning', 'Antistatic'],
  squalane: ['Emollient', 'Skin conditioning', 'Hair conditioning'],
  retinol: ['Skin conditioning'],
  bakuchiol: ['Antioxidant', 'Skin conditioning'],
  'benzoyl-peroxide': ['Blemish-care oxidizing active'],
  'green-tea': ['Antioxidant', 'Soothing', 'Skin conditioning'],
  urea: ['Humectant', 'Keratolytic (high %)'],
  kaolin: ['Absorbent', 'Viscosity controlling'],
  sulfur: ['Blemish-care / scalp cosmetic context'],
};

const SOURCE_KEYS_BY_ID = {
  niacinamide: ['cosing', 'pubmed', 'aad'],
  'salicylic-acid': ['cosing', 'fdaCosmetics', 'pubmed'],
  'hyaluronic-acid': ['cosing', 'cir', 'pubmed'],
  ceramides: ['cosing', 'cir', 'pubmed'],
  'vitamin-c': ['cosing', 'pubmed', 'aad'],
  retinol: ['cosing', 'cir', 'pubmed', 'aad'],
  bakuchiol: ['cosing', 'pubmed'],
  'benzoyl-peroxide': ['fdaCosmetics', 'aad', 'pubmed'],
  'azelaic-acid': ['cosing', 'pubmed', 'aad'],
  'glycolic-acid': ['cosing', 'cir', 'pubmed'],
  'lactic-acid': ['cosing', 'cir', 'pubmed'],
  'mandelic-acid': ['cosing', 'pubmed'],
  urea: ['cosing', 'cir', 'pubmed'],
  sulfur: ['cosing', 'fdaCosmetics'],
  'tea-tree': ['cosing', 'cir', 'pubmed'],
};

// Reuse all 34 verified catalog ingredients from Task 03A without duplicating them.
const ENRICHED_EXISTING = EXISTING_SKIN_INGREDIENTS.map((item) => {
  const isBoth = BOTH_DOMAIN_IDS.has(item.id);
  const category = CATEGORY_MAP[item.id] || 'Soothing ingredients';
  const stripSet = STRIPPED_ALIASES_BY_ID[item.id] || new Set();
  const cleanAliases = (item.aliases || []).filter(
    (a) => !stripSet.has(String(a || '').trim().toLowerCase())
  );
  if (item.id === 'green-tea' && !cleanAliases.includes('green tea')) {
    cleanAliases.push('green tea');
  }
  const sourceKeys = SOURCE_KEYS_BY_ID[item.id] || ['cosing', 'cir'];
  return makeIngredient({
    id: item.id,
    name:
      item.id === 'behentrimonium-chloride'
        ? 'Behentrimonium Chloride'
        : item.id === 'zinc'
          ? 'Zinc (Mineral Conditioning)'
          : item.name,
    inciName: INCI_OVERRIDE_BY_ID[item.id] || item.name,
    aliases: cleanAliases,
    category,
    domain: isBoth ? 'both' : 'skincare',
    cosmeticFunctions: COSMETIC_FUNCTIONS_BY_ID[item.id] || [category],
    simpleExplanation: item.cosmeticPurpose,
    commonUses: [...(item.associatedCategories || [])],
    skincareRelevance: item.cosmeticPurpose,
    haircareRelevance: isBoth
      ? 'Also encountered in cosmetic haircare and scalp-care formulations depending on overall formula and concentration.'
      : null,
    scalpRelevance: ['salicylic-acid', 'tea-tree', 'sulfur', 'urea', 'panthenol', 'niacinamide', 'colloidal-oatmeal'].includes(item.id)
      ? 'Used in select cosmetic scalp-care formulations; persistent or severe flaking/itching requires qualified medical evaluation.'
      : null,
    usageGuidance: item.usageContext,
    precautions: [...(item.precautions || [])],
    evidenceLevel: item.id === 'bakuchiol' || item.id === 'tranexamic-acid'
      ? 'supported_by_research'
      : 'established_cosmetic',
    sourceKeys,
    lastReviewedAt: REVIEW_DATE,
    isExfoliatingOrStrongActive: Boolean(item.isExfoliatingOrStrongActive),
    requiresCautionForSensitive: Boolean(item.requiresCautionForSensitive),
    relatedIngredients:
      item.id === 'hyaluronic-acid'
        ? ['sodium-hyaluronate', 'hydrolyzed-hyaluronic-acid', 'glycerin']
        : item.id === 'vitamin-c'
          ? ['sodium-ascorbyl-phosphate', 'ethyl-ascorbic-acid', 'ferulic-acid', 'tocopherol']
          : item.id === 'retinol'
            ? ['retinaldehyde', 'retinyl-palmitate', 'hydroxypinacolone-retinoate', 'bakuchiol']
            : item.id === 'ceramides'
              ? ['ceramide-np', 'ceramide-ap', 'ceramide-eop', 'cholesterol']
              : [],
  });
});

// Reuse the 18 curated base records originally introduced in Task 05, enriched to canonical schema.
const BASE_ADDITIONAL_RAW = [
  {
    id: 'aqua',
    name: 'Water (Aqua)',
    inciName: 'Aqua',
    aliases: ['aqua', 'water', 'eau', 'water aqua'],
    category: 'Preservatives and formulation ingredients',
    subcategory: 'Solvents & bases',
    domain: 'both',
    ingredientType: 'solvent',
    cosmeticFunctions: ['Solvent'],
    simpleExplanation: 'Primary solvent that dissolves water-soluble ingredients and gives lotions, cleansers, and serums their fluid consistency.',
    commonUses: ['Cleanser', 'Serum', 'Moisturizer', 'Shampoo', 'Conditioner'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing'],
  },
  {
    id: 'petrolatum',
    name: 'Petrolatum',
    inciName: 'Petrolatum',
    aliases: ['petrolatum', 'petroleum jelly', 'white petrolatum'],
    category: 'Moisturizing and barrier-supporting ingredients',
    subcategory: 'Occlusives',
    domain: 'skincare',
    ingredientType: 'occlusive',
    cosmeticFunctions: ['Occlusive', 'Emollient', 'Skin protectant'],
    simpleExplanation: 'Rich occlusive barrier lipid that forms a protective surface film to slow transepidermal water loss.',
    commonUses: ['Moisturizer', 'Lip care', 'Body Care'],
    precautions: ['Check label comfort if your skin feels congested under heavy occlusives.'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir', 'aad'],
    relatedIngredients: ['mineral-oil', 'lanolin', 'shea-butter'],
  },
  {
    id: 'dimethicone',
    name: 'Dimethicone',
    inciName: 'Dimethicone',
    aliases: ['dimethicone'],
    category: 'Hair-conditioning ingredients',
    subcategory: 'Silicones & skin protectants',
    domain: 'both',
    ingredientType: 'protein_polymer',
    cosmeticFunctions: ['Emollient', 'Hair conditioning', 'Skin protectant', 'Antifoaming'],
    simpleExplanation: 'Silicone polymer providing silky slip, frizz/friction smoothing, light surface conditioning, and moisture-retention support.',
    commonUses: ['Moisturizer', 'Sunscreen', 'Conditioner', 'Hair serum', 'Styling products'],
    haircareRelevance: 'Boosts shine appearance, slip for detangling, and frizz management.',
    precautions: ['Notice whether heavy silicone layering weighs down fine or low-porosity hair.'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['amodimethicone', 'dimethiconol', 'cyclopentasiloxane', 'phenyl-trimethicone'],
  },
  {
    id: 'tocopherol',
    name: 'Vitamin E (Tocopherol)',
    inciName: 'Tocopherol',
    aliases: ['tocopherol', 'tocopheryl acetate', 'vitamin e', 'vitamin e tocopherol'],
    category: 'Antioxidants',
    subcategory: 'Oil-soluble antioxidants',
    domain: 'both',
    cosmeticFunctions: ['Antioxidant', 'Skin conditioning', 'Hair conditioning'],
    simpleExplanation: 'Fat-soluble antioxidant and skin/hair conditioning lipid often used to help stabilize formulas and soften dryness.',
    commonUses: ['Serum', 'Moisturizer', 'Sunscreen', 'Hair oil'],
    haircareRelevance: 'Conditioning lipid often present in cosmetic hair oils.',
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['vitamin-c', 'ferulic-acid', 'resveratrol'],
  },
  {
    id: 'ferulic-acid',
    name: 'Ferulic Acid',
    inciName: 'Ferulic Acid',
    aliases: ['ferulic acid'],
    category: 'Antioxidants',
    subcategory: 'Antioxidant stabilizers',
    domain: 'skincare',
    cosmeticFunctions: ['Antioxidant', 'Antioxidant stabilizer'],
    simpleExplanation: 'Plant-derived antioxidant frequently used to support the stability of antioxidant blends such as Vitamin C and E.',
    commonUses: ['Serum'],
    precautions: ['Store antioxidant serums capped away from heat and light.'],
    evidenceLevel: 'supported_by_research',
    sourceKeys: ['cosing', 'pubmed'],
    relatedIngredients: ['vitamin-c', 'tocopherol', 'resveratrol'],
  },
  {
    id: 'kojic-acid',
    name: 'Kojic Acid',
    inciName: 'Kojic Acid',
    aliases: ['kojic acid'],
    category: 'Brightening ingredients',
    subcategory: 'Tone-evening actives',
    domain: 'skincare',
    cosmeticFunctions: ['Skin brightening', 'Antioxidant'],
    simpleExplanation: 'Cosmetic brightening ingredient used in products targeting uneven-looking tone and dark spot appearance.',
    commonUses: ['Serum', 'Spot-care cosmetic products'],
    precautions: ['Patch test before use; discontinue if redness or itching develops.', 'Pair with daily broad-spectrum sunscreen.'],
    evidenceLevel: 'supported_by_research',
    sourceKeys: ['cosing', 'cir', 'pubmed'],
    isExfoliatingOrStrongActive: true,
    requiresCautionForSensitive: true,
    relatedIngredients: ['alpha-arbutin', 'tranexamic-acid', 'niacinamide'],
  },
  {
    id: 'caffeine',
    name: 'Caffeine',
    inciName: 'Caffeine',
    aliases: ['caffeine'],
    category: 'Antioxidants',
    subcategory: 'Eye & scalp cosmetic ingredients',
    domain: 'both',
    cosmeticFunctions: ['Skin conditioning', 'Refreshing'],
    simpleExplanation: 'Cosmetic ingredient commonly featured in eye creams/serums and cosmetic scalp care for refreshing surface appearance.',
    commonUses: ['Eye care', 'Serum', 'Cosmetic scalp-care products'],
    scalpRelevance: 'Included in some cosmetic scalp tonics for refreshing feel; cannot replace professional evaluation for hair shedding or thinning.',
    precautions: ['Do not rely on cosmetic caffeine to treat medical hair loss.'],
    evidenceLevel: 'limited_or_uncertain',
    sourceKeys: ['cosing', 'pubmed'],
    relatedIngredients: ['rosemary-extract', 'green-tea'],
  },
  {
    id: 'sodium-laureth-sulfate',
    name: 'Sodium Laureth Sulfate (SLES)',
    inciName: 'Sodium Laureth Sulfate',
    aliases: ['sodium laureth sulfate', 'sles'],
    category: 'Cleansing agents',
    subcategory: 'Anionic foaming surfactants',
    domain: 'both',
    ingredientType: 'cleansing',
    cosmeticFunctions: ['Surfactant', 'Cleansing', 'Foaming'],
    simpleExplanation: 'Effective anionic surfactant used to lift oil, sweat, and heavy styling buildup in shampoos and body washes.',
    commonUses: ['Shampoo', 'Body Care'],
    haircareRelevance: 'Thorough cleansing agent useful for oily scalps or occasional clarifying.',
    precautions: ['Pair with conditioner on mid-lengths/ends if hair feels dry.'],
    requiresCautionForSensitive: true,
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['sodium-lauryl-sulfate', 'cocamidopropyl-betaine', 'sodium-c14-16-olefin-sulfonate'],
  },
  {
    id: 'sodium-lauryl-sulfate',
    name: 'Sodium Lauryl Sulfate (SLS)',
    inciName: 'Sodium Lauryl Sulfate',
    aliases: ['sodium lauryl sulfate', 'sls'],
    category: 'Cleansing agents',
    subcategory: 'Strong anionic surfactants',
    domain: 'both',
    ingredientType: 'cleansing',
    cosmeticFunctions: ['Surfactant', 'Cleansing', 'Foaming'],
    simpleExplanation: 'Strong anionic foaming surfactant that removes heavy oil and residue; may feel drying on dry or sensitive skin/scalps.',
    commonUses: ['Shampoo', 'Cleanser'],
    precautions: ['Patch test if you have a sensitive or easily irritated scalp.'],
    requiresCautionForSensitive: true,
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['sodium-laureth-sulfate', 'coco-glucoside'],
  },
  {
    id: 'cocamidopropyl-betaine',
    name: 'Cocamidopropyl Betaine (CAPB)',
    inciName: 'Cocamidopropyl Betaine',
    aliases: ['cocamidopropyl betaine', 'capb'],
    category: 'Cleansing agents',
    subcategory: 'Amphoteric co-surfactants',
    domain: 'both',
    ingredientType: 'cleansing',
    cosmeticFunctions: ['Surfactant', 'Cleansing', 'Foaming', 'Antistatic'],
    simpleExplanation: 'Mild amphoteric co-surfactant used to boost gentle foam and soften harsher primary cleansers.',
    commonUses: ['Cleanser', 'Shampoo', 'Body Care'],
    precautions: ['Avoid if you have a known personal sensitivity to CAPB.'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['coco-glucoside', 'sodium-laureth-sulfate'],
  },
  {
    id: 'behentrimonium-chloride',
    name: 'Behentrimonium Chloride (BTAC)',
    inciName: 'Behentrimonium Chloride',
    aliases: ['behentrimonium chloride', 'btac'],
    category: 'Hair-conditioning ingredients',
    subcategory: 'Cationic conditioners',
    domain: 'haircare',
    ingredientType: 'conditioning',
    cosmeticFunctions: ['Antistatic', 'Hair conditioning', 'Preservative'],
    simpleExplanation: 'Cationic conditioning agent that lowers static, smooths the hair cuticle surface, and improves wet detangling slip.',
    commonUses: ['Conditioner', 'Leave-in conditioner', 'Hair mask'],
    precautions: ['Avoid direct eye contact; rinse thoroughly for rinse-out formulas.'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['behentrimonium-methosulfate', 'cetrimonium-chloride', 'dimethicone'],
  },
  {
    id: 'cetyl-stearyl-alcohol',
    name: 'Fatty Alcohols (Cetyl / Cetearyl / Stearyl Alcohol)',
    inciName: 'Cetearyl Alcohol',
    aliases: ['cetearyl alcohol', 'cetyl alcohol', 'stearyl alcohol', 'fatty alcohols'],
    category: 'Moisturizing and barrier-supporting ingredients',
    subcategory: 'Non-drying fatty alcohols',
    domain: 'both',
    ingredientType: 'emollient',
    cosmeticFunctions: ['Emollient', 'Emulsion stabilizing', 'Viscosity controlling'],
    simpleExplanation: 'Non-drying waxy fatty alcohols that thicken emulsions, soften skin/hair, and support slip—distinct from drying denatured alcohols.',
    commonUses: ['Moisturizer', 'Conditioner', 'Hair mask', 'Leave-in conditioner'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['behenyl-alcohol', 'alcohol-denat', 'glyceryl-stearate'],
  },
  {
    id: 'alcohol-denat',
    name: 'Denatured Alcohol (Alcohol Denat. / SD Alcohol)',
    inciName: 'Alcohol Denat.',
    aliases: ['alcohol denat', 'sd alcohol', 'isopropyl alcohol', 'ethanol'],
    category: 'Preservatives and formulation ingredients',
    subcategory: 'Volatile solvents',
    domain: 'both',
    ingredientType: 'solvent',
    cosmeticFunctions: ['Solvent', 'Astringent', 'Viscosity controlling'],
    simpleExplanation: 'Volatile short-chain alcohol used to speed drying time, create lightweight finishes, or dissolve certain actives.',
    commonUses: ['Sunscreen', 'Styling products', 'Toner'],
    precautions: ['Patch test if you have dry, reactive, or eczema-prone skin. Distinct from gentle fatty alcohols.'],
    requiresCautionForSensitive: true,
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['cetyl-stearyl-alcohol', 'benzyl-alcohol'],
  },
  {
    id: 'argan-oil',
    name: 'Argan Oil',
    inciName: 'Argania Spinosa Kernel Oil',
    aliases: ['argan oil', 'argania spinosa kernel oil'],
    category: 'Hair oils',
    subcategory: 'Emollient botanical oils',
    domain: 'both',
    ingredientType: 'emollient',
    cosmeticFunctions: ['Emollient', 'Hair conditioning', 'Skin conditioning'],
    simpleExplanation: 'Plant-derived emollient oil that softens dry hair ends, boosts shine appearance, and helps slow moisture evaporation.',
    commonUses: ['Hair oil', 'Hair mask', 'Moisturizer', 'Body Care'],
    precautions: ['Does not guarantee hair growth or permanent repair of split ends.'],
    evidenceLevel: 'common_practice',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['jojoba-oil', 'marula-oil', 'camellia-oil'],
  },
  {
    id: 'hydrolyzed-protein',
    name: 'Hydrolyzed Proteins (General Group)',
    inciName: 'Hydrolyzed Protein',
    aliases: ['hydrolyzed protein', 'hydrolyzed soy protein', 'hydrolyzed proteins'],
    category: 'Hair-conditioning ingredients',
    subcategory: 'Hydrolyzed protein group',
    domain: 'haircare',
    ingredientType: 'protein_polymer',
    cosmeticFunctions: ['Hair conditioning', 'Film forming'],
    simpleExplanation: 'Protein fragments that temporarily coat and condition the surface of weathered or color-treated strands.',
    commonUses: ['Conditioner', 'Hair mask', 'Leave-in conditioner', 'Styling products'],
    precautions: ['Overuse without moisture can leave some hair types feeling stiff.', 'Does not permanently rebuild internal hair bonds.'],
    evidenceLevel: 'common_practice',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['hydrolyzed-keratin', 'hydrolyzed-wheat-protein', 'hydrolyzed-rice-protein'],
  },
  {
    id: 'polyquaternium',
    name: 'Polyquaterniums (General Family)',
    inciName: 'Polyquaternium',
    aliases: ['polyquaternium', 'polyquaterniums'],
    category: 'Hair-conditioning ingredients',
    subcategory: 'Film-forming conditioners',
    domain: 'haircare',
    ingredientType: 'protein_polymer',
    cosmeticFunctions: ['Antistatic', 'Film forming', 'Hair conditioning'],
    simpleExplanation: 'Lightweight conditioning polymers providing anti-static slip, humidity resistance, and flexible curl/wave hold.',
    commonUses: ['Shampoo', 'Conditioner', 'Curl-care products', 'Styling products'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['polyquaternium-7', 'polyquaternium-10', 'polyquaternium-11'],
  },
  {
    id: 'fragrance-parfum',
    name: 'Fragrance / Parfum',
    inciName: 'Parfum',
    aliases: ['fragrance', 'parfum', 'perfume', 'aroma'],
    category: 'Fragrance-related ingredients',
    subcategory: 'Fragrance blends',
    domain: 'both',
    ingredientType: 'fragrance_allergen',
    cosmeticFunctions: ['Perfuming'],
    simpleExplanation: 'Added solely to give a product scent; provides no functional skincare or haircare benefit.',
    commonUses: ['Cleanser', 'Moisturizer', 'Shampoo', 'Conditioner', 'Styling products'],
    requiresCautionForSensitive: true,
    precautions: ['Unscented products may still contain masking fragrances—check the actual INCI list.'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'euFragranceAllergens', 'aad'],
    relatedIngredients: ['linalool', 'limonene', 'geraniol', 'citronellol'],
  },
  {
    id: 'phenoxyethanol',
    name: 'Phenoxyethanol',
    inciName: 'Phenoxyethanol',
    aliases: ['phenoxyethanol'],
    category: 'Preservatives and formulation ingredients',
    subcategory: 'Preservatives',
    domain: 'both',
    ingredientType: 'preservative',
    cosmeticFunctions: ['Preservative'],
    simpleExplanation: 'Common cosmetic preservative helping protect water-based products against microbial contamination during normal use.',
    commonUses: ['Cleanser', 'Serum', 'Moisturizer', 'Shampoo', 'Conditioner'],
    precautions: ['Water-based products require preservation to prevent spoilage during normal use.'],
    evidenceLevel: 'established_cosmetic',
    sourceKeys: ['cosing', 'cir'],
    relatedIngredients: ['ethylhexylglycerin', 'sodium-benzoate', 'potassium-sorbate'],
  },
].map(makeIngredient);

const INGREDIENT_KB = [
  ...ENRICHED_EXISTING,
  ...BASE_ADDITIONAL_RAW,
  ...SKINCARE_AND_FORMULATION_INGREDIENTS,
  ...HAIRCARE_AND_SCALP_INGREDIENTS,
  ...ADDITIONAL_COSMETIC_INGREDIENTS,
];

const INGREDIENT_KB_BY_ID = new Map(INGREDIENT_KB.map((item) => [item.id, item]));
const INGREDIENT_CATEGORIES = [...new Set(INGREDIENT_KB.map((item) => item.category))].sort();
const INGREDIENT_FUNCTIONS = [
  ...new Set(INGREDIENT_KB.flatMap((item) => item.cosmeticFunctions || [])),
].sort();
const INGREDIENT_TYPES = [
  ...new Set(INGREDIENT_KB.map((item) => item.ingredientType).filter(Boolean)),
].sort();

const FEATURED_SPOTLIGHT_IDS = [
  'niacinamide',
  'ceramide-np',
  'salicylic-acid',
  'sodium-hyaluronate',
  'retinaldehyde',
  'zinc-oxide',
  'behentrimonium-methosulfate',
  'amodimethicone',
  'jojoba-oil',
  'hydrolyzed-keratin',
  'piroctone-olamine',
  'coco-glucoside',
];

function getEvidenceMeta(level) {
  return (
    EVIDENCE_LEVEL_META[level] || {
      key: level || 'insufficient_information',
      label: 'Insufficient information',
      shortLabel: 'Insufficient info',
      description: 'Reference metadata unavailable.',
    }
  );
}

function getIngredientStats(records = INGREDIENT_KB) {
  const categoryCounts = {};
  const evidenceCounts = {};
  const typeCounts = {};
  let skincareCount = 0;
  let haircareCount = 0;
  let bothCount = 0;

  for (const item of records) {
    const dom = item.domain || 'skincare';
    if (dom === 'skincare') skincareCount += 1;
    else if (dom === 'haircare') haircareCount += 1;
    else {
      bothCount += 1;
      skincareCount += 1;
      haircareCount += 1;
    }
    const cat = item.category || 'Other';
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    const ev = item.evidenceLevel || 'insufficient_information';
    evidenceCounts[ev] = (evidenceCounts[ev] || 0) + 1;
    const tp = item.ingredientType || 'other';
    typeCounts[tp] = (typeCounts[tp] || 0) + 1;
  }

  return {
    totalIngredients: records.length,
    skincareCount,
    haircareCount,
    bothCount,
    domainCounts: {
      all: records.length,
      skincare: skincareCount,
      haircare: haircareCount,
      both: bothCount,
    },
    categoryCounts,
    evidenceCounts,
    typeCounts,
  };
}

function listIngredientRecords({
  q = '',
  category = '',
  domain = '',
  evidenceLevel = '',
  fn = '',
  ingredientType = '',
  hasCaution = '',
} = {}) {
  const query = String(q || '').trim().toLowerCase();
  const cat = String(category || '').trim().toLowerCase();
  const dom = String(domain || '').trim().toLowerCase();
  const ev = String(evidenceLevel || '').trim().toLowerCase();
  const fnLower = String(fn || '').trim().toLowerCase();
  const typeLower = String(ingredientType || '').trim().toLowerCase();
  const cautionBool =
    hasCaution === true || hasCaution === 'true'
      ? true
      : hasCaution === false || hasCaution === 'false'
        ? false
        : null;

  return INGREDIENT_KB.filter((item) => {
    if (cat && item.category.toLowerCase() !== cat) return false;
    if (dom && dom !== 'all') {
      if (dom === 'both') {
        if (item.domain !== 'both') return false;
      } else if (item.domain !== dom && item.domain !== 'both') {
        return false;
      }
    }
    if (ev && item.evidenceLevel.toLowerCase() !== ev) return false;
    if (fnLower && !(item.cosmeticFunctions || []).some((f) => f.toLowerCase().includes(fnLower))) {
      return false;
    }
    if (typeLower && String(item.ingredientType || '').toLowerCase() !== typeLower) return false;
    if (cautionBool === true && !item.requiresCautionForSensitive && !(item.precautions || []).length) {
      return false;
    }
    if (cautionBool === false && item.requiresCautionForSensitive) return false;
    if (query) {
      const hay = [
        item.name,
        item.inciName,
        item.category,
        item.subcategory,
        item.simpleExplanation,
        item.generalFunction,
        ...(item.aliases || []),
        ...(item.commonNames || []),
        ...(item.cosmeticFunctions || []),
        ...(item.commonUses || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

function getIngredientRecordById(id) {
  if (!id || typeof id !== 'string') return null;
  return INGREDIENT_KB_BY_ID.get(id.trim().toLowerCase()) || null;
}

module.exports = {
  REVIEW_DATE,
  EVIDENCE_LEVELS,
  EVIDENCE_LEVEL_META,
  FEATURED_SPOTLIGHT_IDS,
  INGREDIENT_KB,
  INGREDIENT_CATEGORIES,
  INGREDIENT_FUNCTIONS,
  INGREDIENT_TYPES,
  buildSources,
  getEvidenceMeta,
  getIngredientStats,
  listIngredientRecords,
  getIngredientRecordById,
};
