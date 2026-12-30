export const DEFAULT_INGREDIENT_FILTERS = {
  tab: 'browse',
  domain: 'all',
  q: '',
  category: '',
  fn: '',
  ingredientType: '',
  evidenceLevel: '',
  skinType: '',
  hairType: '',
  scalpType: '',
  hasCaution: '',
  sort: 'relevance',
  page: 1,
};

const VALID_TABS = new Set(['browse', 'analyzer', 'compatibility', 'compare', 'saved']);
const VALID_DOMAINS = new Set(['all', 'skincare', 'haircare', 'both']);
const VALID_SORTS = new Set(['relevance', 'name', 'category', 'recently_reviewed', 'evidence']);

export function parseIngredientSearchParams(searchParams) {
  const get = (k) => (searchParams?.get ? searchParams.get(k) || '' : '');
  const tab = VALID_TABS.has(get('tab')) ? get('tab') : 'browse';
  const domain = VALID_DOMAINS.has(get('domain')) ? get('domain') : 'all';
  const sort = VALID_SORTS.has(get('sort')) ? get('sort') : 'relevance';
  const pageRaw = Number(get('page'));
  return {
    tab,
    domain,
    q: get('q'),
    category: get('category'),
    fn: get('fn'),
    ingredientType: get('ingredientType'),
    evidenceLevel: get('evidenceLevel'),
    skinType: get('skinType'),
    hairType: get('hairType'),
    scalpType: get('scalpType'),
    hasCaution: get('hasCaution'),
    sort,
    page: Number.isInteger(pageRaw) && pageRaw >= 1 ? pageRaw : 1,
  };
}

export function buildIngredientSearchParams(filters = {}) {
  const params = new URLSearchParams();
  if (filters.tab && filters.tab !== 'browse') params.set('tab', filters.tab);
  if (filters.domain && filters.domain !== 'all') params.set('domain', filters.domain);
  if (filters.q) params.set('q', filters.q);
  if (filters.category) params.set('category', filters.category);
  if (filters.fn) params.set('fn', filters.fn);
  if (filters.ingredientType) params.set('ingredientType', filters.ingredientType);
  if (filters.evidenceLevel) params.set('evidenceLevel', filters.evidenceLevel);
  if (filters.skinType) params.set('skinType', filters.skinType);
  if (filters.hairType) params.set('hairType', filters.hairType);
  if (filters.scalpType) params.set('scalpType', filters.scalpType);
  if (filters.hasCaution) params.set('hasCaution', filters.hasCaution);
  if (filters.sort && filters.sort !== 'relevance') params.set('sort', filters.sort);
  if (Number(filters.page) > 1) params.set('page', String(filters.page));
  return params;
}

export function buildApiIngredientParams(filters = {}, limit = 24) {
  const params = {
    domain: filters.domain || 'all',
    sort: filters.sort || 'relevance',
    page: filters.page || 1,
    limit,
  };
  if (filters.q?.trim()) params.q = filters.q.trim();
  if (filters.category) params.category = filters.category;
  if (filters.fn) params.fn = filters.fn;
  if (filters.ingredientType) params.ingredientType = filters.ingredientType;
  if (filters.evidenceLevel) params.evidenceLevel = filters.evidenceLevel;
  if (filters.skinType) params.skinType = filters.skinType;
  if (filters.hairType) params.hairType = filters.hairType;
  if (filters.scalpType) params.scalpType = filters.scalpType;
  if (filters.hasCaution) params.hasCaution = filters.hasCaution;
  return params;
}

const EVIDENCE_DISPLAY = {
  established_cosmetic: 'Established function',
  supported_by_research: 'Research-supported',
  common_practice: 'Common practice',
  limited_or_uncertain: 'Limited evidence',
  insufficient_information: 'Insufficient info',
};

export function buildIngredientFilterChips(filters = {}) {
  const chips = [];
  if (filters.domain && filters.domain !== 'all') {
    const labelMap = { skincare: 'Skincare', haircare: 'Haircare & Scalp', both: 'Both domains' };
    chips.push({ key: 'domain', label: `Domain: ${labelMap[filters.domain] || filters.domain}` });
  }
  if (filters.q?.trim()) chips.push({ key: 'q', label: `Search: ${filters.q.trim()}` });
  if (filters.category) chips.push({ key: 'category', label: `Category: ${filters.category}` });
  if (filters.fn) chips.push({ key: 'fn', label: `Function: ${filters.fn}` });
  if (filters.ingredientType) chips.push({ key: 'ingredientType', label: `Type: ${filters.ingredientType.replace(/_/g, ' ')}` });
  if (filters.evidenceLevel) {
    chips.push({ key: 'evidenceLevel', label: `Evidence: ${EVIDENCE_DISPLAY[filters.evidenceLevel] || filters.evidenceLevel}` });
  }
  if (filters.skinType) chips.push({ key: 'skinType', label: `Skin: ${filters.skinType}` });
  if (filters.hairType) chips.push({ key: 'hairType', label: `Hair: ${filters.hairType}` });
  if (filters.scalpType) chips.push({ key: 'scalpType', label: `Scalp: ${filters.scalpType}` });
  if (filters.hasCaution === 'true') chips.push({ key: 'hasCaution', label: 'Has caution notes' });
  if (filters.hasCaution === 'false') chips.push({ key: 'hasCaution', label: 'Lower irritation profile' });
  return chips;
}

export function formatEvidenceBadge(level) {
  switch (level) {
    case 'established_cosmetic':
      return { text: 'Well-established function', shortText: 'Established function', cls: 'pi-badge--success' };
    case 'supported_by_research':
      return { text: 'Supported by research', shortText: 'Research-supported', cls: 'pi-badge--info' };
    case 'common_practice':
      return { text: 'Supported by common practice', shortText: 'Common practice', cls: 'pi-badge--info' };
    case 'limited_or_uncertain':
      return { text: 'Emerging / limited evidence', shortText: 'Limited evidence', cls: 'pi-badge--warning' };
    default:
      return { text: 'Insufficient information', shortText: 'Insufficient info', cls: 'pi-badge--muted' };
  }
}

export function formatRelationshipLabel(relationshipType) {
  switch (relationshipType) {
    case 'verified_complete_inci':
      return { text: 'Verified complete INCI match', cls: 'pi-badge--success' };
    case 'verified_key_ingredient':
      return { text: 'Verified key ingredient', cls: 'pi-badge--success' };
    case 'catalog_declared_ingredient':
      return { text: 'Catalogue-declared key ingredient', cls: 'pi-badge--info' };
    default:
      return { text: 'Not in current KB', cls: 'pi-badge--muted' };
  }
}
