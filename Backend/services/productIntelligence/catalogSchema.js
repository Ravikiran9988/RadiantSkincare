const {
  getCatalogProducts,
  getEverydayEssentials,
} = require('../recommendations/productCatalogService');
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
  Treatment: 'Spot-care cosmetic products',
  'Eye Care': 'Eye care',
  'Body Care': 'Moisturizer',
  'Lip Care': 'Lip care',
  'Complete Routine': 'Complete Routine',
};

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
  const canonicalCategory = mapLegacyCategory(entry.productType, entry.productName);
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
    domain: 'skincare',
    category: canonicalCategory,
    subcategory: entry.productType || '',
    legacyProductType: entry.productType || '',
    formulationType: entry.isCompleteRoutine ? 'Routine outline' : entry.productType || 'Formulation reference',
    isCompleteRoutine: Boolean(entry.isCompleteRoutine),
    isPurchasable: false,
    beginnerFriendly: Boolean(entry.beginnerFriendly),
    brand: null,
    manufacturer: null,
    skinTypes: Array.isArray(entry.skinTypes) ? [...entry.skinTypes] : [],
    hairTypes: [],
    porosities: [],
    scalpTypes: [],
    concerns: Array.isArray(entry.concerns) ? [...entry.concerns] : [],
    goals: [],
    fullIngredientList: [],
    keyIngredients: Array.isArray(entry.keyIngredients) ? [...entry.keyIngredients] : [],
    routineStepLabels: Array.isArray(entry.routineStepLabels) ? [...entry.routineStepLabels] : [],
    ingredientDataQuality: entry.ingredientDataQuality || 'missing',
    usageInstructions: entry.howToUse || null,
    usageFrequency: null,
    routineTiming: entry.routine || null,
    tips: entry.tips || null,
    precautions: entry.safetyNotes || null,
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
    dataSource:
      entry.source === 'everyday_essentials'
        ? 'Frontend/src/data/everydayEssentials.js (non-branded formulation reference)'
        : 'Frontend/src/data/products.js (non-branded formulation reference)',
    lastVerifiedAt: '2026-12-19',
    verificationStatus: 'formulation_reference',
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
  return { valid: errors.length === 0, errors };
}

/**
 * Returns the complete unified catalog (skincare formulation references + any
 * injected/future verified MongoDB products). Never invents retail products.
 */
async function getUnifiedCatalog({ extraProducts = [] } = {}) {
  const [skincareRaw, essentialsRaw] = await Promise.all([
    getCatalogProducts(),
    getEverydayEssentials(),
  ]);

  const mapped = [...skincareRaw, ...essentialsRaw].map(mapLegacyProductToCatalogEntry);
  const byId = new Map(mapped.map((item) => [String(item.productId).toUpperCase(), item]));

  for (const extra of Array.isArray(extraProducts) ? extraProducts : []) {
    if (extra && extra.productId) {
      const key = String(extra.productId).toUpperCase();
      if (!byId.has(key)) {
        mapped.push(extra);
        byId.set(key, extra);
      }
    }
  }

  return mapped;
}

async function getUnifiedProductById(productId, { extraProducts = [] } = {}) {
  if (!productId || typeof productId !== 'string') return null;
  const target = productId.trim().toUpperCase();
  const catalog = await getUnifiedCatalog({ extraProducts });
  return catalog.find((item) => String(item.productId).toUpperCase() === target) || null;
}

function getCatalogSummary(catalog = []) {
  const skincareCount = catalog.filter((p) => p.domain === 'skincare').length;
  const haircareCount = catalog.filter((p) => p.domain === 'haircare').length;
  const verifiedRetailCount = catalog.filter((p) => p.verificationStatus === 'verified').length;
  const referenceCount = catalog.filter((p) => p.verificationStatus === 'formulation_reference').length;
  const pricedCount = catalog.filter((p) => typeof p.price === 'number' && p.currency).length;

  return {
    totalProducts: catalog.length,
    skincareCount,
    haircareCount,
    verifiedRetailCount,
    formulationReferenceCount: referenceCount,
    pricedCount,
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
  validateProductRecord,
  getUnifiedCatalog,
  getUnifiedProductById,
  getCatalogSummary,
};
