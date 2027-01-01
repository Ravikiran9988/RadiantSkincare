/**
 * Pure URL-query & filter-chip helpers for the Products Discovery Dashboard.
 * Kept framework-free for deterministic Node unit testing.
 */

export const VALID_PRODUCT_DOMAINS = ['all', 'skincare', 'haircare', 'essentials'];
export const VALID_PRODUCT_SORTS = [
  'relevance',
  'recommended',
  'name',
  'newest',
  'category',
  'suitability',
  'price_asc',
  'price_desc',
];

export const DEFAULT_PRODUCT_FILTERS = Object.freeze({
  domain: 'all',
  q: '',
  category: '',
  subcategory: '',
  texture: '',
  skinType: 'All',
  skinConcern: 'All',
  hairType: '',
  porosity: '',
  scalpType: '',
  hairConcern: '',
  ingredient: '',
  routineTiming: '',
  verificationStatus: '',
  fragranceFreeOnly: false,
  minimalIngredientOnly: false,
  beginnerOnly: false,
  hasVerifiedPrice: false,
  sort: 'relevance',
  page: 1,
});

export function parseProductSearchParams(searchParams) {
  const get = (key) => (searchParams?.get ? searchParams.get(key) || '' : '');
  const rawDomain = get('domain').toLowerCase();
  const rawSort = get('sort');
  const rawPage = Number(get('page'));

  return {
    domain: VALID_PRODUCT_DOMAINS.includes(rawDomain) ? rawDomain : 'all',
    q: get('q'),
    category: get('category'),
    subcategory: get('subcategory'),
    texture: get('texture'),
    skinType: get('skinType') || 'All',
    skinConcern: get('skinConcern') || 'All',
    hairType: get('hairType'),
    porosity: get('porosity'),
    scalpType: get('scalpType'),
    hairConcern: get('hairConcern'),
    ingredient: get('ingredient'),
    routineTiming: get('timing'),
    verificationStatus: get('verificationStatus'),
    fragranceFreeOnly: get('ff') === 'true',
    minimalIngredientOnly: get('minimal') === 'true',
    beginnerOnly: get('beginner') === 'true',
    hasVerifiedPrice: get('verifiedPrice') === 'true',
    sort: VALID_PRODUCT_SORTS.includes(rawSort) ? rawSort : 'relevance',
    page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1,
  };
}

export function buildProductSearchParams(filters) {
  const params = new URLSearchParams();
  if (filters.domain && filters.domain !== 'all') params.set('domain', filters.domain);
  if (filters.q?.trim()) params.set('q', filters.q.trim());
  if (filters.category) params.set('category', filters.category);
  if (filters.subcategory) params.set('subcategory', filters.subcategory);
  if (filters.texture) params.set('texture', filters.texture);
  if (filters.domain !== 'haircare') {
    if (filters.skinType && filters.skinType !== 'All') params.set('skinType', filters.skinType);
    if (filters.skinConcern && filters.skinConcern !== 'All') params.set('skinConcern', filters.skinConcern);
  }
  if (filters.domain !== 'skincare' && filters.domain !== 'essentials') {
    if (filters.hairType) params.set('hairType', filters.hairType);
    if (filters.porosity) params.set('porosity', filters.porosity);
    if (filters.scalpType) params.set('scalpType', filters.scalpType);
    if (filters.hairConcern) params.set('hairConcern', filters.hairConcern);
  }
  if (filters.ingredient?.trim()) params.set('ingredient', filters.ingredient.trim());
  if (filters.routineTiming) params.set('timing', filters.routineTiming);
  if (filters.verificationStatus) params.set('verificationStatus', filters.verificationStatus);
  if (filters.fragranceFreeOnly) params.set('ff', 'true');
  if (filters.minimalIngredientOnly) params.set('minimal', 'true');
  if (filters.beginnerOnly) params.set('beginner', 'true');
  if (filters.hasVerifiedPrice) params.set('verifiedPrice', 'true');
  if (filters.sort && filters.sort !== 'relevance') params.set('sort', filters.sort);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  return params;
}

export function buildActiveFilterChips(filters) {
  const chips = [];
  if (filters.domain && filters.domain !== 'all') {
    const labelMap = {
      skincare: 'Skin Care',
      haircare: 'Hair Care',
      essentials: 'Everyday Essentials',
    };
    chips.push({ key: 'domain', label: `Section: ${labelMap[filters.domain] || filters.domain}` });
  }
  if (filters.q?.trim()) chips.push({ key: 'q', label: `Search: "${filters.q.trim()}"` });
  if (filters.category) chips.push({ key: 'category', label: `Category: ${filters.category}` });
  if (filters.subcategory) chips.push({ key: 'subcategory', label: `Subcategory: ${filters.subcategory}` });
  if (filters.texture) chips.push({ key: 'texture', label: `Texture: ${filters.texture}` });
  if (filters.skinType && filters.skinType !== 'All') {
    chips.push({ key: 'skinType', label: `Skin: ${filters.skinType}` });
  }
  if (filters.skinConcern && filters.skinConcern !== 'All') {
    chips.push({ key: 'skinConcern', label: `Concern: ${filters.skinConcern}` });
  }
  if (filters.hairType) chips.push({ key: 'hairType', label: `Hair: ${filters.hairType}` });
  if (filters.porosity) chips.push({ key: 'porosity', label: `Porosity: ${filters.porosity}` });
  if (filters.scalpType) chips.push({ key: 'scalpType', label: `Scalp: ${filters.scalpType}` });
  if (filters.hairConcern) chips.push({ key: 'hairConcern', label: `Hair concern: ${filters.hairConcern}` });
  if (filters.ingredient?.trim()) {
    chips.push({ key: 'ingredient', label: `Ingredient: ${filters.ingredient.trim()}` });
  }
  if (filters.routineTiming) chips.push({ key: 'routineTiming', label: `Timing: ${filters.routineTiming}` });
  if (filters.verificationStatus) {
    chips.push({ key: 'verificationStatus', label: `Status: ${filters.verificationStatus}` });
  }
  if (filters.fragranceFreeOnly) chips.push({ key: 'fragranceFreeOnly', label: 'Fragrance-Free Claimed' });
  if (filters.minimalIngredientOnly) chips.push({ key: 'minimalIngredientOnly', label: 'Minimal Ingredient List' });
  if (filters.beginnerOnly) chips.push({ key: 'beginnerOnly', label: 'Beginner Essentials' });
  if (filters.hasVerifiedPrice) chips.push({ key: 'hasVerifiedPrice', label: 'Verified Price Only' });
  return chips;
}

export function buildApiProductParams(filters, limit = 24) {
  const params = {
    domain: filters.domain === 'essentials' ? 'essentials' : filters.domain,
    sort: filters.sort || 'relevance',
    page: filters.page || 1,
    limit,
  };
  if (filters.category) params.category = filters.category;
  if (filters.subcategory) params.subcategory = filters.subcategory;
  if (filters.texture) params.texture = filters.texture;
  if (filters.q?.trim()) params.q = filters.q.trim();
  if (filters.ingredient?.trim()) params.ingredient = filters.ingredient.trim();
  if (filters.routineTiming) params.routineTiming = filters.routineTiming;
  if (filters.verificationStatus) params.verificationStatus = filters.verificationStatus;
  if (filters.domain !== 'haircare') {
    if (filters.skinType && filters.skinType !== 'All' && filters.skinType !== 'Not Sure') {
      params.skinType = filters.skinType;
    }
    if (filters.skinConcern && filters.skinConcern !== 'All' && filters.skinConcern !== 'Not Sure') {
      params.skinConcern = filters.skinConcern;
    }
  }
  if (filters.domain !== 'skincare' && filters.domain !== 'essentials') {
    if (filters.hairType) params.hairType = filters.hairType;
    if (filters.porosity) params.porosity = filters.porosity;
    if (filters.scalpType) params.scalpType = filters.scalpType;
    if (filters.hairConcern) params.hairConcern = filters.hairConcern;
  }
  if (filters.fragranceFreeOnly) params.fragranceFreeOnly = 'true';
  if (filters.minimalIngredientOnly) params.minimalIngredientOnly = 'true';
  if (filters.beginnerOnly || filters.skinType === 'Not Sure' || filters.skinConcern === 'Not Sure') {
    params.beginnerOnly = 'true';
  }
  if (filters.hasVerifiedPrice) params.hasVerifiedPrice = 'true';
  return params;
}
