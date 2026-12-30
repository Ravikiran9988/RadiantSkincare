const {
  getCatalogProducts,
  getEverydayEssentials,
  getHaircareProducts,
} = require('../recommendations/productCatalogService');
const CatalogProduct = require('../../models/CatalogProduct');
const { CURRENCY_CODES, PRODUCT_DOMAINS, VERIFICATION_STATUSES } = require('../../models/CatalogProduct');

const SKINCARE_CATEGORIES = [
  'Cleanser',
  'Moisturizer',
  'Sunscreen',
  'Serum',
  'Toner',
  'Exfoliant',
  'Face mask',
  'Eye care',
  'Lip care',
  'Spot-care cosmetic products',
];

const HAIRCARE_CATEGORIES = [
  'Shampoo',
  'Conditioner',
  'Leave-in conditioner',
  'Hair mask',
  'Hair oil',
  'Hair serum',
  'Styling products',
  'Curl-care products',
  'Cosmetic scalp-care products',
];

// Preserves legacy product_type labels from products.js / everydayEssentials.js verbatim
// while mapping them cleanly to the expanded Task 05 category taxonomy.
const LEGACY_TO_CANONICAL_CATEGORY = {
  Cleanser: 'Cleanser',
  Moisturizer: 'Moisturizer',
  Sunscreen: 'Sunscreen',
  Serum: 'Serum',
  Essence: 'Toner',
  Toner: 'Toner',
  Treatment: 'Spot-care cosmetic products',
  Exfoliant: 'Exfoliant',
  'Face Mask': 'Face mask',
  'Face mask': 'Face mask',
  'Eye Care': 'Eye care',
  'Eye care': 'Eye care',
  'Body Care': 'Moisturizer',
  'Lip Care': 'Lip care',
  'Lip care': 'Lip care',
  'Complete Routine': 'Complete Routine',
};

const DB_CATALOG_TTL_MS = 30000;
let dbCatalogCache = { loadedAt: 0, entries: null };

function invalidateCatalogCache() {
  dbCatalogCache = { loadedAt: 0, entries: null };
}

function mapLegacyCategory(productType, productName = '') {
  const nameLower = String(productName || '').toLowerCase();
  if (productType === 'Treatment') {
    if (nameLower.includes('mask')) return 'Face mask';
    if (
      nameLower.includes('exfoli') ||
      nameLower.includes('peel') ||
      nameLower.includes('aha') ||
      nameLower.includes('bha') ||
      nameLower.includes('toner')
    ) {
      return nameLower.includes('toner') ? 'Toner' : 'Exfoliant';
    }
    return 'Spot-care cosmetic products';
  }
  return LEGACY_TO_CANONICAL_CATEGORY[productType] || productType;
}

function mapLegacyProductToCatalogEntry(entry) {
  const isHaircare = entry.domain === 'haircare';
  const canonicalCategory = isHaircare
    ? entry.productType
    : mapLegacyCategory(entry.productType, entry.productName);
  const unavailableFields = [
    'brand',
    'manufacturer',
    'price',
    'currency',
    'size',
    'availabilityCountries',
    'officialUrl',
    'imageUrl',
    'fullIngredientList',
    'ingredientConcentrations',
    'rating',
    'reviewCount',
    'hypoallergenic',
    'nonComedogenic',
    'clinicallyTested',
  ];
  if (entry.claims?.fragranceFree?.value !== true) {
    unavailableFields.push('fragranceFree');
  }

  return {
    productId: entry.productId,
    productName: entry.productName,
    description: entry.description || '',
    domain: isHaircare ? 'haircare' : 'skincare',
    collection: entry.collection || (isHaircare ? 'haircare' : entry.source === 'everyday_essentials' ? 'everyday_essentials' : 'skincare'),
    isEverydayEssential: Boolean(entry.isEverydayEssential || entry.source === 'everyday_essentials'),
    category: canonicalCategory,
    subcategory: entry.subcategory || entry.productType || canonicalCategory,
    legacyProductType: entry.productType || '',
    formulationType: entry.isCompleteRoutine ? 'Routine outline' : entry.formulationType || entry.productType || 'Formulation reference',
    texture: entry.texture || (entry.isCompleteRoutine ? 'Routine outline' : 'Formulation'),
    isCompleteRoutine: Boolean(entry.isCompleteRoutine),
    isPurchasable: false,
    beginnerFriendly: Boolean(entry.beginnerFriendly),
    brand: null,
    manufacturer: null,
    skinTypes: !isHaircare && Array.isArray(entry.skinTypes) ? [...entry.skinTypes] : [],
    hairTypes: isHaircare && Array.isArray(entry.hairTypes) ? [...entry.hairTypes] : [],
    porosities: isHaircare && Array.isArray(entry.porosities) ? [...entry.porosities] : [],
    scalpTypes: isHaircare && Array.isArray(entry.scalpTypes) ? [...entry.scalpTypes] : [],
    concerns: Array.isArray(entry.concerns) ? [...entry.concerns] : [],
    goals: [],
    fullIngredientList: [],
    keyIngredients: Array.isArray(entry.keyIngredients) ? [...entry.keyIngredients] : [],
    routineStepLabels: Array.isArray(entry.routineStepLabels) ? [...entry.routineStepLabels] : [],
    ingredientDataQuality: entry.ingredientDataQuality || 'missing',
    ingredientListNote:
      entry.ingredientListNote ||
      (entry.isCompleteRoutine
        ? 'Routine outline step labels only—not individual ingredients.'
        : 'Key ingredients listed for reference; always inspect the complete retail INCI formula.'),
    intendedPurpose: entry.whyRecommended || entry.description || '',
    usageInstructions: entry.howToUse || null,
    usageFrequency: entry.usageFrequency || null,
    routineTiming: entry.routine || null,
    tips: entry.tips || null,
    precautions: entry.safetyNotes || null,
    patchTestGuidance:
      entry.patchTestGuidance ||
      'Patch test on a small discreet area for 24–48 hours prior to widespread application.',
    limitations: Array.isArray(entry.limitations)
      ? [...entry.limitations]
      : [
          'Non-branded formulation reference — brands, prices, ratings, and store links are never fabricated.',
          'Partial key ingredients listed rather than full product INCI percentage breakdown.',
        ],
    whyRecommended: entry.whyRecommended || '',
    imageUrl: null,
    officialUrl: null,
    price: null,
    currency: null,
    sizeValue: null,
    sizeUnit: null,
    availabilityCountries: [],
    claims: entry.claims || {
      fragranceFree: { value: null, basis: 'unavailable', note: 'Fragrance status is not specified.' },
      nonComedogenic: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
      hypoallergenic: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
      clinicallyTested: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
    },
    fragranceFree: entry.claims?.fragranceFree?.value === true,
    dataSource:
      entry.source === 'everyday_essentials'
        ? 'Frontend/src/data/everydayEssentials.js (non-branded formulation reference)'
        : entry.source === 'haircare'
          ? 'Frontend/src/data/haircareCatalog.json (non-branded formulation reference)'
          : 'Frontend/src/data/products.js (non-branded formulation reference)',
    lastVerifiedAt: '2026-12-30',
    verificationStatus: 'formulation_reference',
    archived: false,
    unavailableFields: [...new Set(unavailableFields)],
  };
}

function validateProductRecord(record) {
  const errors = [];
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    return { valid: false, errors: ['Product record must be an object'] };
  }
  if (typeof record.productId !== 'string' || !/^[A-Za-z0-9-]{3,40}$/.test(record.productId.trim())) {
    errors.push('productId must be 3–40 alphanumeric/hyphen characters');
  }
  if (typeof record.productName !== 'string' || !record.productName.trim()) {
    errors.push('productName is required');
  }
  if (!PRODUCT_DOMAINS.includes(record.domain)) {
    errors.push(`domain must be one of: ${PRODUCT_DOMAINS.join(', ')}`);
  }
  if (typeof record.category !== 'string' || !record.category.trim()) {
    errors.push('category is required');
  }
  if (record.verificationStatus && !VERIFICATION_STATUSES.includes(record.verificationStatus)) {
    errors.push(`verificationStatus must be one of: ${VERIFICATION_STATUSES.join(', ')}`);
  }
  if (record.price !== undefined && record.price !== null) {
    if (typeof record.price !== 'number' || !Number.isFinite(record.price) || record.price < 0) {
      errors.push('price must be a non-negative number or null');
    } else if (!record.currency || !CURRENCY_CODES.includes(record.currency)) {
      errors.push(`currency must be one of ${CURRENCY_CODES.join(', ')} when price is provided`);
    }
  }
  if (record.officialUrl && !/^https?:\/\//i.test(String(record.officialUrl))) {
    errors.push('officialUrl must start with http:// or https://');
  }
  if (record.imageUrl && !/^https?:\/\//i.test(String(record.imageUrl))) {
    errors.push('imageUrl must start with http:// or https://');
  }
  if (record.verificationStatus === 'verified' && !record.brand) {
    errors.push('verified retail products must include a brand name');
  }
  if (record.sizeValue !== undefined && record.sizeValue !== null) {
    if (typeof record.sizeValue !== 'number' || !Number.isFinite(record.sizeValue) || record.sizeValue <= 0) {
      errors.push('sizeValue must be a positive number or null');
    }
  }
  return { valid: errors.length === 0, errors };
}

function normalizeDbCatalogProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const plain = typeof raw.toObject === 'function' ? raw.toObject({ depopulate: true }) : raw;
  const productId = String(plain.productId || '').trim().toUpperCase();
  if (!productId) return null;
  const isFragranceFree =
    plain.claims?.fragranceFree?.value === true || plain.fragranceFree === true;
  const claims = plain.claims || {
    fragranceFree: isFragranceFree
      ? { value: true, basis: 'catalog_text', note: 'Specified as fragrance-free in catalog metadata.' }
      : { value: null, basis: 'unavailable', note: 'Fragrance status is not specified.' },
    nonComedogenic: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
    hypoallergenic: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
    clinicallyTested: { value: null, basis: 'unavailable', note: 'Not certified in catalog data.' },
  };
  return {
    productId,
    productName: plain.productName || productId,
    description: plain.description || '',
    domain: plain.domain === 'haircare' ? 'haircare' : 'skincare',
    collection:
      plain.collection ||
      (plain.domain === 'haircare'
        ? 'haircare'
        : plain.isEverydayEssential
          ? 'everyday_essentials'
          : 'skincare'),
    isEverydayEssential: Boolean(plain.isEverydayEssential),
    category: plain.category || 'General',
    subcategory: plain.subcategory || plain.category || '',
    legacyProductType: plain.legacyProductType || plain.category || '',
    formulationType: plain.formulationType || 'Formulation reference',
    texture: plain.texture || 'Formulation',
    isCompleteRoutine: Boolean(plain.isCompleteRoutine),
    isPurchasable: Boolean(plain.isPurchasable),
    beginnerFriendly: Boolean(plain.beginnerFriendly),
    brand: plain.brand || null,
    manufacturer: plain.manufacturer || null,
    skinTypes: Array.isArray(plain.skinTypes) ? [...plain.skinTypes] : [],
    hairTypes: Array.isArray(plain.hairTypes) ? [...plain.hairTypes] : [],
    porosities: Array.isArray(plain.porosities) ? [...plain.porosities] : [],
    scalpTypes: Array.isArray(plain.scalpTypes) ? [...plain.scalpTypes] : [],
    concerns: Array.isArray(plain.concerns) ? [...plain.concerns] : [],
    goals: Array.isArray(plain.goals) ? [...plain.goals] : [],
    fullIngredientList: Array.isArray(plain.fullIngredientList) ? [...plain.fullIngredientList] : [],
    keyIngredients: Array.isArray(plain.keyIngredients) ? [...plain.keyIngredients] : [],
    routineStepLabels: Array.isArray(plain.routineStepLabels) ? [...plain.routineStepLabels] : [],
    ingredientDataQuality:
      plain.ingredientDataQuality ||
      (Array.isArray(plain.fullIngredientList) && plain.fullIngredientList.length > 0
        ? 'full_verified'
        : Array.isArray(plain.keyIngredients) && plain.keyIngredients.length > 0
          ? 'listed'
          : 'missing'),
    ingredientListNote:
      plain.ingredientListNote ||
      (Array.isArray(plain.fullIngredientList) && plain.fullIngredientList.length > 0
        ? 'Full verified INCI list recorded alongside key featured actives.'
        : 'Key featured ingredients shown for educational reference; not a complete INCI formula.'),
    intendedPurpose: plain.intendedPurpose || plain.whyRecommended || plain.description || '',
    usageInstructions: plain.usageInstructions || null,
    usageFrequency: plain.usageFrequency || null,
    routineTiming: plain.routineTiming || null,
    tips: plain.tips || null,
    precautions: plain.precautions || null,
    patchTestGuidance:
      plain.patchTestGuidance ||
      'Patch test a small discreet area for 24–48 hours before widespread application.',
    limitations: Array.isArray(plain.limitations)
      ? [...plain.limitations]
      : [
          plain.verificationStatus === 'verified'
            ? 'Information reflects manually recorded data; verify physical retail labels before purchase.'
            : 'Formulation reference entry — incomplete commercial details are never guessed.',
        ],
    whyRecommended: plain.whyRecommended || '',
    imageUrl: plain.imageUrl || null,
    officialUrl: plain.officialUrl || null,
    price: typeof plain.price === 'number' && Number.isFinite(plain.price) ? plain.price : null,
    currency: plain.currency || null,
    sizeValue: plain.sizeValue || null,
    sizeUnit: plain.sizeUnit || null,
    availabilityCountries: Array.isArray(plain.availabilityCountries) ? [...plain.availabilityCountries] : [],
    claims,
    fragranceFree: isFragranceFree,
    dataSource: plain.dataSource || 'Admin CMS / Unified Catalogue',
    lastVerifiedAt: plain.lastVerifiedAt || null,
    verificationStatus: plain.verificationStatus || 'formulation_reference',
    verificationNote: plain.verificationNote || null,
    verifiedBy: plain.verifiedBy || null,
    archived: Boolean(plain.archived || plain.status === 'archived'),
    unavailableFields: Array.isArray(plain.unavailableFields) ? [...plain.unavailableFields] : [],
  };
}

async function loadDbCatalogEntries() {
  const isTestEnv = process.env.NODE_ENV === 'test';
  const now = Date.now();
  if (!isTestEnv && dbCatalogCache.entries && now - dbCatalogCache.loadedAt < DB_CATALOG_TTL_MS) {
    return dbCatalogCache.entries;
  }
  try {
    const docs = await CatalogProduct.find({});
    const mapped = Array.isArray(docs) ? docs.map(normalizeDbCatalogProduct).filter(Boolean) : [];
    if (!isTestEnv) {
      dbCatalogCache = { loadedAt: now, entries: mapped };
    }
    return mapped;
  } catch (err) {
    if (String(err?.message || '').includes('DATABASE_URL environment variable is required')) {
      return [];
    }
    throw err;
  }
}

/**
 * Returns the complete canonical unified catalog (skincare + essentials + haircare
 * reference formulations overlaid cleanly with live DB-managed CatalogProduct records).
 */
async function getUnifiedCatalog({ extraProducts = [], includeArchived = false, includeDb = true } = {}) {
  const [skincareRaw, essentialsRaw, haircareRaw, dbProducts] = await Promise.all([
    getCatalogProducts(),
    getEverydayEssentials(),
    getHaircareProducts(),
    includeDb ? loadDbCatalogEntries() : Promise.resolve([]),
  ]);

  const byId = new Map();
  for (const raw of [...skincareRaw, ...essentialsRaw, ...haircareRaw]) {
    const item = mapLegacyProductToCatalogEntry(raw);
    byId.set(String(item.productId).toUpperCase(), item);
  }

  for (const dbItem of dbProducts) {
    byId.set(String(dbItem.productId).toUpperCase(), dbItem);
  }

  for (const extra of Array.isArray(extraProducts) ? extraProducts : []) {
    if (extra && extra.productId) {
      const normalized = normalizeDbCatalogProduct(extra) || extra;
      const key = String(normalized.productId).toUpperCase();
      byId.set(key, normalized);
    }
  }

  const all = [...byId.values()];
  return includeArchived ? all : all.filter((item) => !item.archived);
}

async function getUnifiedProductById(productId, { extraProducts = [], includeArchived = false, includeDb = true } = {}) {
  if (!productId || typeof productId !== 'string') return null;
  const target = productId.trim().toUpperCase();
  const catalog = await getUnifiedCatalog({ extraProducts, includeArchived, includeDb });
  return catalog.find((item) => String(item.productId).toUpperCase() === target) || null;
}

function getCatalogSummary(catalog = []) {
  const skincareCount = catalog.filter((p) => p.domain === 'skincare').length;
  const haircareCount = catalog.filter((p) => p.domain === 'haircare').length;
  const essentialsCount = catalog.filter((p) => Boolean(p.isEverydayEssential)).length;
  const verifiedRetailCount = catalog.filter((p) => p.verificationStatus === 'verified').length;
  const referenceCount = catalog.filter((p) => p.verificationStatus === 'formulation_reference').length;
  const unverifiedCount = catalog.filter((p) => p.verificationStatus === 'unverified').length;
  const pricedCount = catalog.filter((p) => typeof p.price === 'number' && p.currency).length;

  const categoryCounts = {};
  const domainCategoryCounts = { skincare: {}, haircare: {}, essentials: {} };
  const subcategoryCounts = {};
  const subcategoriesByDomain = { all: new Set(), skincare: new Set(), haircare: new Set(), essentials: new Set() };
  const textureCounts = {};
  const routineTimingSet = new Set();
  const ingredientFreq = new Map();

  for (const item of catalog) {
    if (item.category) {
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
      const domBucket = item.domain === 'haircare' ? domainCategoryCounts.haircare : domainCategoryCounts.skincare;
      domBucket[item.category] = (domBucket[item.category] || 0) + 1;
      if (item.isEverydayEssential) {
        domainCategoryCounts.essentials[item.category] = (domainCategoryCounts.essentials[item.category] || 0) + 1;
      }
    }
    if (item.subcategory) {
      subcategoryCounts[item.subcategory] = (subcategoryCounts[item.subcategory] || 0) + 1;
      subcategoriesByDomain.all.add(item.subcategory);
      if (item.domain === 'haircare') subcategoriesByDomain.haircare.add(item.subcategory);
      else subcategoriesByDomain.skincare.add(item.subcategory);
      if (item.isEverydayEssential) subcategoriesByDomain.essentials.add(item.subcategory);
    }
    if (item.texture) {
      textureCounts[item.texture] = (textureCounts[item.texture] || 0) + 1;
    }
    if (item.routineTiming) {
      routineTimingSet.add(item.routineTiming);
    }
    for (const ing of item.keyIngredients || []) {
      const clean = String(ing || '').trim();
      if (!clean) continue;
      ingredientFreq.set(clean, (ingredientFreq.get(clean) || 0) + 1);
    }
  }

  const topIngredients = [...ingredientFreq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 28)
    .map(([name, count]) => ({ name, count }));

  return {
    totalProducts: catalog.length,
    skincareCount,
    haircareCount,
    essentialsCount,
    verifiedRetailCount,
    formulationReferenceCount: referenceCount,
    unverifiedCount,
    pricedCount,
    categoryCounts,
    domainCategoryCounts,
    subcategoryCounts,
    subcategoriesByDomain: {
      all: [...subcategoriesByDomain.all].sort(),
      skincare: [...subcategoriesByDomain.skincare].sort(),
      haircare: [...subcategoriesByDomain.haircare].sort(),
      essentials: [...subcategoriesByDomain.essentials].sort(),
    },
    textureCounts,
    textures: Object.keys(textureCounts).sort(),
    routineTimings: [...routineTimingSet].sort(),
    topIngredients,
    haircareNotice:
      haircareCount === 0
        ? 'No verified haircare product entries exist in the active catalog yet. Haircare browsing remains category-level until verified products are added.'
        : null,
    pricingNotice:
      pricedCount === 0
        ? 'All active entries are non-branded formulation references without verified prices, brands, or purchase URLs.'
        : null,
  };
}

module.exports = {
  SKINCARE_CATEGORIES,
  HAIRCARE_CATEGORIES,
  LEGACY_TO_CANONICAL_CATEGORY,
  mapLegacyCategory,
  mapLegacyProductToCatalogEntry,
  normalizeDbCatalogProduct,
  validateProductRecord,
  invalidateCatalogCache,
  getUnifiedCatalog,
  getUnifiedProductById,
  getCatalogSummary,
};
