const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const CATALOG_PATH = path.resolve(__dirname, '..', '..', '..', 'Frontend', 'src', 'data', 'products.js');
const ESSENTIALS_PATH = path.resolve(
  __dirname,
  '..',
  '..',
  '..',
  'Frontend',
  'src',
  'data',
  'everydayEssentials.js'
);
const HAIRCARE_CATALOG_PATH = path.resolve(
  __dirname,
  '..',
  '..',
  '..',
  'Frontend',
  'src',
  'data',
  'haircareCatalog.json'
);

let catalogCache = null;
let loadPromise = null;
let haircareSyncCache = null;

const BASE_UNAVAILABLE_FIELDS = [
  'brand',
  'price',
  'budgetTier',
  'externalUrl',
  'rating',
  'reviewCount',
  'availability',
  'ingredientConcentrations',
  'hypoallergenic',
  'nonComedogenic',
  'clinicallyTested',
];

function detectFragranceClaim(rawProduct) {
  const searchable = [
    rawProduct.product_name,
    rawProduct.description,
    rawProduct.tips,
    rawProduct.safety_notes,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // Explicit non-absolute wording must NOT be treated as strictly fragrance-free.
  if (searchable.includes('without heavy fragrance')) {
    return {
      value: null,
      basis: 'unverified',
      note: 'Catalog description mentions "without heavy fragrance", which does not guarantee a fragrance-free product.',
    };
  }
  if (/\bfragrance[- ]free\b/.test(searchable)) {
    return {
      value: true,
      basis: 'catalog_text',
      note: 'Described as fragrance-free in formulation text; always verify the actual third-party product label.',
    };
  }
  return {
    value: null,
    basis: 'unavailable',
    note: 'Fragrance status is not specified in this non-branded catalog entry.',
  };
}

function inferTextureAndSubcategory(rawProduct, productType, isHaircare) {
  const nameLower = String(rawProduct.product_name || '').toLowerCase();
  const explicitSub = typeof rawProduct.subcategory === 'string' && rawProduct.subcategory.trim()
    ? rawProduct.subcategory.trim()
    : '';
  const explicitForm = typeof rawProduct.formulation_type === 'string' && rawProduct.formulation_type.trim()
    ? rawProduct.formulation_type.trim()
    : '';
  const explicitTexture = typeof rawProduct.texture === 'string' && rawProduct.texture.trim()
    ? rawProduct.texture.trim()
    : '';

  let texture = explicitTexture;
  if (!texture) {
    if (productType === 'Complete Routine') texture = 'Routine outline';
    else if (nameLower.includes('balm') || nameLower.includes('salve') || nameLower.includes('ointment')) texture = 'Balm';
    else if (nameLower.includes('oil') || nameLower.includes('drops') || nameLower.includes('elixir')) texture = 'Oil';
    else if (nameLower.includes('powder')) texture = 'Powder';
    else if (nameLower.includes('patch') || nameLower.includes('stick') || nameLower.includes('bar')) texture = 'Stick / Solid';
    else if (nameLower.includes('clay') || nameLower.includes('kaolin') || nameLower.includes('paste')) texture = 'Clay / Paste';
    else if (nameLower.includes('mist') || nameLower.includes('spray')) texture = 'Spray / Mist';
    else if (nameLower.includes('foam') || nameLower.includes('mousse')) texture = 'Foam';
    else if (nameLower.includes('gel-cream')) texture = 'Gel';
    else if (nameLower.includes('gel') || nameLower.includes('jelly')) texture = 'Gel';
    else if (nameLower.includes('fluid')) texture = 'Fluid';
    else if (nameLower.includes('serum') || nameLower.includes('concentrate')) texture = 'Serum';
    else if (nameLower.includes('toner') || nameLower.includes('micellar') || nameLower.includes('essence') || nameLower.includes('water') || nameLower.includes('tonic')) texture = 'Liquid';
    else if (nameLower.includes('lotion') || nameLower.includes('milk')) texture = 'Lotion';
    else if (nameLower.includes('cream') || nameLower.includes('custard') || nameLower.includes('mask')) texture = 'Cream';
    else if (isHaircare && productType === 'Shampoo') texture = 'Liquid';
    else texture = 'Cream';
  }

  let subcategory = explicitSub;
  if (!subcategory) {
    if (productType === 'Complete Routine') subcategory = 'Routine Outline';
    else if (productType === 'Cleanser') {
      if (nameLower.includes('balm')) subcategory = 'Cleansing Balm';
      else if (nameLower.includes('oil cleanser') || nameLower.includes('cleansing oil')) subcategory = 'Oil Cleanser';
      else if (nameLower.includes('micellar')) subcategory = 'Micellar Water';
      else if (nameLower.includes('cream')) subcategory = 'Cream Cleanser';
      else if (nameLower.includes('foam')) subcategory = 'Foaming Cleanser';
      else if (nameLower.includes('clay')) subcategory = 'Clay Cleanser';
      else if (nameLower.includes('gel')) subcategory = 'Gel Cleanser';
      else subcategory = 'Gentle Cleanser';
    } else if (productType === 'Body Care') {
      if (nameLower.includes('wash')) subcategory = 'Body Wash';
      else if (nameLower.includes('hand')) subcategory = 'Hand Cream';
      else if (nameLower.includes('foot')) subcategory = 'Foot Care';
      else if (nameLower.includes('scrub')) subcategory = 'Body Exfoliant';
      else subcategory = 'Body Lotion & Balm';
    } else if (productType === 'Lip Care' || nameLower.includes('lip')) {
      subcategory = nameLower.includes('spf') ? 'Sunscreen Lip Balm' : nameLower.includes('mask') ? 'Overnight Lip Mask' : 'Barrier Lip Balm';
    } else if (productType === 'Sunscreen') {
      if (nameLower.includes('tinted')) subcategory = 'Tinted Sunscreen';
      else if (nameLower.includes('mineral')) subcategory = 'Mineral Sunscreen';
      else if (nameLower.includes('matte') || nameLower.includes('oil-control')) subcategory = 'Matte Sunscreen';
      else if (nameLower.includes('gel')) subcategory = 'Gel Sunscreen';
      else subcategory = 'Daily Broad-Spectrum Sunscreen';
    } else if (productType === 'Treatment' || productType === 'Exfoliant' || productType === 'Face Mask') {
      if (nameLower.includes('overnight') || nameLower.includes('sleep mask')) subcategory = 'Overnight Mask';
      else if (nameLower.includes('mask') || nameLower.includes('clay')) subcategory = 'Wash-Off Mask';
      else if (nameLower.includes('spot') || nameLower.includes('blemish') || nameLower.includes('patch')) subcategory = 'Targeted Spot Care';
      else if (nameLower.includes('aha') || nameLower.includes('bha') || nameLower.includes('pha') || nameLower.includes('acid') || nameLower.includes('exfoli') || nameLower.includes('peel') || nameLower.includes('enzyme')) subcategory = 'Leave-On Exfoliant';
      else subcategory = 'Targeted Treatment';
    } else if (productType === 'Essence' || productType === 'Toner') {
      subcategory = nameLower.includes('toner') ? 'Hydrating / Balancing Toner' : 'Soothing Essence';
    } else if (isHaircare && productType === 'Shampoo') {
      subcategory = nameLower.includes('clarifying') ? 'Clarifying Shampoo' : nameLower.includes('co-wash') ? 'Co-Wash Cleanser' : 'Gentle Shampoo';
    } else {
      subcategory = productType || 'Formulation';
    }
  }

  const formulationType = explicitForm || `${texture} ${productType || 'Formulation'}`.trim();
  return { subcategory, formulationType, texture };
}

function inferUsageAndSafetyMetadata(rawProduct, productType, keyIngredients, isCompleteRoutine, isHaircare) {
  const nameAndSafety = `${rawProduct.product_name || ''} ${rawProduct.safety_notes || ''} ${keyIngredients.join(' ')}`.toLowerCase();
  const isStrongActive = /retinol|retinal|salicylic|glycolic|lactic|mandelic|benzoyl peroxide|urea 20%|sulfur/i.test(nameAndSafety);

  const usageFrequency =
    typeof rawProduct.usage_frequency === 'string' && rawProduct.usage_frequency.trim()
      ? rawProduct.usage_frequency.trim()
      : isCompleteRoutine
        ? 'Daily AM/PM framework'
        : isHaircare
          ? String(rawProduct.routine || '').includes('Between Washes')
            ? 'Wash days & between washes as needed'
            : 'Wash days (or per hair schedule)'
          : isStrongActive
            ? 'Introduce gradually (1–3 evenings/week)'
            : String(rawProduct.routine || '') === 'AM'
              ? 'Daily morning'
              : 'Daily AM/PM as tolerated';

  const patchTestGuidance =
    typeof rawProduct.patch_test_guidance === 'string' && rawProduct.patch_test_guidance.trim()
      ? rawProduct.patch_test_guidance.trim()
      : isHaircare
        ? 'Patch test on the inner forearm or behind the ear for 24–48 hours before widespread scalp or hairline application.'
        : isStrongActive
          ? 'Patch test a small jawline area for 24–48 hours before full-face application, introduce gradually, and wear morning broad-spectrum SPF 30+.'
          : 'Patch test new formulas on a small discreet area for 24–48 hours before integrating into your full daily routine.';

  const limitations = Array.isArray(rawProduct.limitations) && rawProduct.limitations.length > 0
    ? rawProduct.limitations
    : [
        'Non-branded educational formulation reference — retail brands, prices, and commercial availability are not assigned.',
        isCompleteRoutine
          ? 'Routine outline steps only — ingredient suitability depends on the individual products chosen for each step.'
          : 'Lists key featured ingredients rather than a complete retail INCI formula deck.',
        'Exact ingredient percentages, pH values, and formal clinical or allergy certifications are unavailable and never inferred.',
      ];

  const ingredientListNote = isCompleteRoutine
    ? 'Routine bundle outlines step roles rather than itemized INCI formulation ingredients.'
    : 'Key featured ingredients shown for education—always inspect the full retail bottle INCI list before purchasing.';

  return { usageFrequency, patchTestGuidance, limitations, ingredientListNote };
}

function normalizeCatalogEntry(rawProduct, source) {
  const productType = typeof rawProduct.product_type === 'string' ? rawProduct.product_type.trim() : '';
  const isCompleteRoutine = productType === 'Complete Routine';
  const rawIngredients = Array.isArray(rawProduct.key_ingredients)
    ? rawProduct.key_ingredients.filter((item) => typeof item === 'string' && item.trim())
    : [];

  const fragranceClaim = detectFragranceClaim(rawProduct);
  const unavailableFields =
    fragranceClaim.value === true
      ? [...BASE_UNAVAILABLE_FIELDS]
      : [...BASE_UNAVAILABLE_FIELDS, 'fragranceFree'];

  let ingredientDataQuality = 'missing';
  if (isCompleteRoutine) {
    ingredientDataQuality = 'routine_steps_only';
  } else if (rawIngredients.length > 0) {
    ingredientDataQuality = 'listed';
  }

  const isHaircare = source === 'haircare';
  const isEverydayEssential = source === 'everyday_essentials';
  const collection = isHaircare
    ? 'haircare'
    : isEverydayEssential
      ? 'everyday_essentials'
      : 'skincare';
  const { subcategory, formulationType, texture } = inferTextureAndSubcategory(
    rawProduct,
    productType,
    isHaircare
  );
  const {
    usageFrequency,
    patchTestGuidance,
    limitations,
    ingredientListNote,
  } = inferUsageAndSafetyMetadata(rawProduct, productType, rawIngredients, isCompleteRoutine, isHaircare);

  return {
    productId: rawProduct.product_id,
    productName: rawProduct.product_name,
    productType,
    subcategory,
    formulationType,
    texture,
    domain: isHaircare ? 'haircare' : 'skincare',
    collection,
    isEverydayEssential,
    source,
    beginnerFriendly: Boolean(rawProduct.beginner_friendly),
    isCompleteRoutine,
    brand: null,
    price: null,
    budgetTier: null,
    externalUrl: null,
    rating: null,
    reviewCount: null,
    availability: null,
    skinTypes: !isHaircare && Array.isArray(rawProduct.skin_types) ? [...rawProduct.skin_types] : [],
    hairTypes: isHaircare && Array.isArray(rawProduct.hair_types) ? [...rawProduct.hair_types] : [],
    porosities: isHaircare && Array.isArray(rawProduct.porosities) ? [...rawProduct.porosities] : [],
    scalpTypes: isHaircare && Array.isArray(rawProduct.scalp_types) ? [...rawProduct.scalp_types] : [],
    concerns: Array.isArray(rawProduct.concerns) ? [...rawProduct.concerns] : [],
    // Routine bundles in PROD128-PROD132 & PROD207-PROD210 list step names inside key_ingredients rather than single verified actives.
    keyIngredients: isCompleteRoutine ? [] : [...rawIngredients],
    routineStepLabels: isCompleteRoutine ? [...rawIngredients] : [],
    ingredientDataQuality,
    ingredientListNote,
    description: typeof rawProduct.description === 'string' ? rawProduct.description : '',
    whyRecommended: typeof rawProduct.why_recommended === 'string' ? rawProduct.why_recommended : '',
    howToUse: typeof rawProduct.how_to_use === 'string' ? rawProduct.how_to_use : null,
    usageFrequency,
    routine: typeof rawProduct.routine === 'string' ? rawProduct.routine : null,
    tips: typeof rawProduct.tips === 'string' ? rawProduct.tips : null,
    safetyNotes: typeof rawProduct.safety_notes === 'string' ? rawProduct.safety_notes : null,
    patchTestGuidance,
    limitations,
    claims: {
      fragranceFree: fragranceClaim,
      nonComedogenic: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
      hypoallergenic: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
      clinicallyTested: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
    },
    unavailableFields,
  };
}

function loadHaircareSync() {
  if (haircareSyncCache) return haircareSyncCache;
  try {
    const raw = JSON.parse(fs.readFileSync(HAIRCARE_CATALOG_PATH, 'utf8'));
    const list = Array.isArray(raw) ? raw : [];
    haircareSyncCache = list.map((p) => normalizeCatalogEntry(p, 'haircare'));
  } catch {
    haircareSyncCache = [];
  }
  return haircareSyncCache;
}

async function ensureCatalogLoaded() {
  if (catalogCache) return catalogCache;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const [catalogMod, essentialsMod] = await Promise.all([
      import(pathToFileURL(CATALOG_PATH).href),
      import(pathToFileURL(ESSENTIALS_PATH).href),
    ]);

    const rawProducts = Array.isArray(catalogMod.default) ? catalogMod.default : [];
    const rawEssentials = Array.isArray(essentialsMod.default) ? essentialsMod.default : [];

    const products = rawProducts.map((p) => normalizeCatalogEntry(p, 'catalog'));
    const everydayEssentials = rawEssentials.map((p) => normalizeCatalogEntry(p, 'everyday_essentials'));
    const haircareProducts = loadHaircareSync();
    const byId = new Map();
    for (const item of [...products, ...everydayEssentials, ...haircareProducts]) {
      byId.set(String(item.productId).toUpperCase(), item);
    }

    const productTypes = Array.isArray(catalogMod.PRODUCT_TYPES)
      ? catalogMod.PRODUCT_TYPES.filter((t) => t !== 'Any Product')
      : [...new Set(products.map((p) => p.productType))];

    catalogCache = {
      products,
      everydayEssentials,
      haircareProducts,
      byId,
      productTypes,
      catalogCount: products.length,
      essentialsCount: everydayEssentials.length,
      haircareCount: haircareProducts.length,
    };
    return catalogCache;
  })();

  try {
    return await loadPromise;
  } finally {
    loadPromise = null;
  }
}

async function getCatalogProducts() {
  const loaded = await ensureCatalogLoaded();
  return loaded.products;
}

async function getEverydayEssentials() {
  const loaded = await ensureCatalogLoaded();
  return loaded.everydayEssentials;
}

async function getHaircareProducts() {
  const loaded = await ensureCatalogLoaded();
  return loaded.haircareProducts;
}

function getHaircareProductsSync() {
  return loadHaircareSync();
}

async function getProductById(productId) {
  if (!productId || typeof productId !== 'string') return null;
  const loaded = await ensureCatalogLoaded();
  return loaded.byId.get(productId.trim().toUpperCase()) || null;
}

async function getProductTypes() {
  const loaded = await ensureCatalogLoaded();
  return loaded.productTypes;
}

module.exports = {
  ensureCatalogLoaded,
  getCatalogProducts,
  getEverydayEssentials,
  getHaircareProducts,
  getHaircareProductsSync,
  getProductById,
  getProductTypes,
  detectFragranceClaim,
  normalizeCatalogEntry,
};
