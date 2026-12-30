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

  return {
    productId: rawProduct.product_id,
    productName: rawProduct.product_name,
    productType,
    domain: isHaircare ? 'haircare' : 'skincare',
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
    // Routine bundles in PROD128-PROD132 list step names inside key_ingredients rather than single verified actives.
    keyIngredients: isCompleteRoutine ? [] : [...rawIngredients],
    routineStepLabels: isCompleteRoutine ? [...rawIngredients] : [],
    ingredientDataQuality,
    description: typeof rawProduct.description === 'string' ? rawProduct.description : '',
    whyRecommended: typeof rawProduct.why_recommended === 'string' ? rawProduct.why_recommended : '',
    howToUse: typeof rawProduct.how_to_use === 'string' ? rawProduct.how_to_use : null,
    routine: typeof rawProduct.routine === 'string' ? rawProduct.routine : null,
    tips: typeof rawProduct.tips === 'string' ? rawProduct.tips : null,
    safetyNotes: typeof rawProduct.safety_notes === 'string' ? rawProduct.safety_notes : null,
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
