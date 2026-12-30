const REVIEW_DATE = '2026-12-31';

const EVIDENCE_LEVELS = [
  'established_cosmetic',
  'supported_by_research',
  'common_practice',
  'limited_or_uncertain',
  'insufficient_information',
];

const EVIDENCE_LEVEL_META = {
  established_cosmetic: {
    key: 'established_cosmetic',
    label: 'Well-established cosmetic function',
    shortLabel: 'Established function',
    description:
      'Widely documented role in cosmetic formulation nomenclature and routine product design. Tolerance still depends on concentration and finished formula.',
  },
  supported_by_research: {
    key: 'supported_by_research',
    label: 'Supported by relevant research',
    shortLabel: 'Research-supported',
    description:
      'Published cosmetic or dermatologic literature supports potential surface cosmetic benefits, though study design, concentration, and vehicle vary.',
  },
  common_practice: {
    key: 'common_practice',
    label: 'Supported by relevant research',
    shortLabel: 'Common practice',
    description:
      'Commonly used in cosmetic formulations based on established practice and formulation literature; results depend on overall product context.',
  },
  limited_or_uncertain: {
    key: 'limited_or_uncertain',
    label: 'Emerging or limited evidence',
    shortLabel: 'Limited evidence',
    description:
      'Preliminary, formulation-dependent, or mixed cosmetic evidence. Avoid assuming universal effectiveness.',
  },
  insufficient_information: {
    key: 'insufficient_information',
    label: 'Insufficient information',
    shortLabel: 'Insufficient info',
    description:
      'Available reference data is limited. Check authoritative nomenclature and finished-product disclosures before relying on claims.',
  },
};

// Real, verifiable institutional reference sources (no fabricated study titles or fake PMIDs).
const SOURCE_LIBRARY = {
  cosing: {
    title: 'European Commission CosIng Cosmetic Ingredient Database',
    publisher: 'European Commission',
    url: 'https://ec.europa.eu/growth/tools-databases/cosing/',
    date: null,
    note: 'Cosmetic nomenclature and listed functions. CosIng listing does not automatically establish safety at every concentration or in every jurisdiction.',
  },
  cir: {
    title: 'Cosmetic Ingredient Review (CIR) Safety Assessments',
    publisher: 'Cosmetic Ingredient Review',
    url: 'https://www.cir-safety.org/',
    date: null,
    note: 'Independent safety review reports for specific cosmetic ingredients within stated use conditions.',
  },
  fdaCosmetics: {
    title: 'FDA Cosmetics Ingredients & Labeling Overview',
    publisher: 'U.S. Food and Drug Administration',
    url: 'https://www.fda.gov/cosmetics/cosmetic-ingredients',
    date: null,
    note: 'Regulatory overview of cosmetic labeling, color additives, and OTC drug distinctions where applicable (e.g., sunscreens, anti-dandruff actives).',
  },
  pubmed: {
    title: 'PubMed / NCBI Biomedical & Dermatologic Literature Index',
    publisher: 'National Library of Medicine (NCBI)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/',
    date: null,
    note: 'Peer-reviewed literature archive. Review individual concentration, study size, and formulation context before generalizing findings.',
  },
  aad: {
    title: 'American Academy of Dermatology Public Skincare Education',
    publisher: 'American Academy of Dermatology (AAD)',
    url: 'https://www.aad.org/public/everyday-care',
    date: null,
    note: 'General consumer education on cosmetic skin and haircare practices.',
  },
  euFragranceAllergens: {
    title: 'EU Cosmetic Regulation Fragrance Allergen Labeling Guidance',
    publisher: 'European Commission',
    url: 'https://ec.europa.eu/growth/sectors/cosmetics/cosmetic-products-specific-topics/fragrance-allergens-labelling_en',
    date: null,
    note: 'Regulatory labeling context for fragrance components that may trigger contact sensitization in susceptible individuals.',
  },
};

function buildSources(keys = ['cosing']) {
  const unique = [...new Set(keys.filter((k) => SOURCE_LIBRARY[k]))];
  const resolved = unique.length > 0 ? unique : ['cosing'];
  return resolved.map((k) => ({ ...SOURCE_LIBRARY[k] }));
}

function buildSourceSummary(keys = ['cosing']) {
  const srcs = buildSources(keys);
  return srcs.map((s) => s.title).join('; ');
}

function normalizeIngredientType(category = '', rawType = '') {
  if (rawType) return rawType;
  const c = String(category || '').toLowerCase();
  if (c.includes('humectant') || c.includes('hydrating')) return 'humectant';
  if (c.includes('barrier') || c.includes('emollient')) return 'emollient';
  if (c.includes('occlusive')) return 'occlusive';
  if (c.includes('sunscreen') || c.includes('uv filter')) return 'uv_filter';
  if (c.includes('conditioning')) return 'conditioning';
  if (c.includes('cleansing') || c.includes('surfactant')) return 'cleansing';
  if (c.includes('preservative')) return 'preservative';
  if (c.includes('solvent')) return 'solvent';
  if (c.includes('fragrance')) return 'fragrance_allergen';
  if (c.includes('protein') || c.includes('film-forming') || c.includes('silicone')) return 'protein_polymer';
  if (c.includes('exfoliat') || c.includes('retinoid') || c.includes('antioxidant') || c.includes('brighten')) return 'active';
  if (c.includes('oil')) return 'emollient';
  if (c.includes('soothing') || c.includes('scalp')) return 'botanical';
  if (c.includes('stabilizer') || c.includes('thickener') || c.includes('clay') || c.includes('texture')) return 'stabilizer_texture';
  return 'other';
}

function makeIngredient(spec) {
  const domain = ['skincare', 'haircare', 'both'].includes(spec.domain) ? spec.domain : 'skincare';
  const sourceKeys = Array.isArray(spec.sourceKeys) && spec.sourceKeys.length > 0 ? spec.sourceKeys : ['cosing', 'cir'];
  const sources = Array.isArray(spec.sources) && spec.sources.length > 0 ? spec.sources : buildSources(sourceKeys);
  const simpleExplanation = spec.simpleExplanation || spec.generalFunction || '';
  const precautions = Array.isArray(spec.precautions)
    ? spec.precautions.filter(Boolean)
    : spec.precautions
      ? [String(spec.precautions)]
      : [];
  const commonUses = Array.isArray(spec.commonUses) ? spec.commonUses : [];
  const aliases = [...new Set((spec.aliases || []).map((a) => String(a).trim().toLowerCase()).filter(Boolean))];
  const evidenceLevel = EVIDENCE_LEVELS.includes(spec.evidenceLevel) ? spec.evidenceLevel : 'established_cosmetic';
  const skinTypes = Array.isArray(spec.skinTypeConsiderations)
    ? spec.skinTypeConsiderations
    : domain === 'haircare'
      ? []
      : ['Dry', 'Normal', 'Combination', 'Oily'];
  const hairTypes = Array.isArray(spec.hairTypeConsiderations)
    ? spec.hairTypeConsiderations
    : domain === 'skincare'
      ? []
      : ['Straight', 'Wavy', 'Curly', 'Coily'];
  const scalpTypes = Array.isArray(spec.scalpTypeConsiderations)
    ? spec.scalpTypeConsiderations
    : domain === 'skincare'
      ? []
      : [];

  return {
    id: spec.id,
    name: spec.name,
    inciName: spec.inciName || spec.name,
    commonNames: Array.isArray(spec.commonNames) ? spec.commonNames : [spec.name],
    aliases,
    category: spec.category,
    subcategory: spec.subcategory || spec.category,
    domain,
    ingredientType: normalizeIngredientType(spec.category, spec.ingredientType),
    cosmeticFunctions:
      Array.isArray(spec.cosmeticFunctions) && spec.cosmeticFunctions.length > 0
        ? spec.cosmeticFunctions
        : [spec.category],
    simpleExplanation,
    generalFunction: simpleExplanation,
    technicalDescription:
      spec.technicalDescription ||
      `${spec.name} (${spec.inciName || spec.name}) is catalogued in cosmetic references primarily as ${spec.category.toLowerCase()}. Performance depends on finished-product concentration, vehicle, pH, and exposure time.`,
    commonUses,
    relatedProductCategories: Array.isArray(spec.relatedProductCategories)
      ? spec.relatedProductCategories
      : commonUses,
    skincareRelevance: domain === 'haircare' ? null : spec.skincareRelevance || simpleExplanation,
    haircareRelevance: domain === 'skincare' ? null : spec.haircareRelevance || simpleExplanation,
    scalpRelevance: spec.scalpRelevance || null,
    skinTypeConsiderations: skinTypes,
    hairTypeConsiderations: hairTypes,
    scalpTypeConsiderations: scalpTypes,
    suitabilityConsiderations:
      spec.suitabilityConsiderations ||
      (spec.requiresCautionForSensitive
        ? 'Tolerance varies; patch test finished products and introduce gradually on sensitive skin or scalps.'
        : 'Widely used across cosmetic formulas, though individual sensitivities and formula texture preferences vary.'),
    irritationConsiderations:
      spec.irritationConsiderations ||
      (spec.requiresCautionForSensitive
        ? 'May cause dryness, tingling, or irritation at higher concentrations, low pH, or frequent layering.'
        : 'Generally low irritation potential on its own in standard cosmetic use; finished-product context matters.'),
    formulationContext:
      spec.formulationContext ||
      'Exact percentage is not disclosed for non-branded reference entries. Cosmetic performance depends on overall formulation, packaging, and usage instructions.',
    usageGuidance:
      spec.usageGuidance ||
      'Follow finished product label directions and patch test new leave-on formulations before regular use.',
    limitations:
      Array.isArray(spec.limitations) && spec.limitations.length > 0
        ? spec.limitations
        : [
            'Concentrations and finished-product vehicles vary widely; presence in a key-ingredient list does not confirm potency or clinical results.',
            'Cosmetic ingredient encyclopedia content is educational only and cannot diagnose or treat medical skin or scalp conditions.',
          ],
    precautions,
    compatibilitySummary:
      spec.compatibilitySummary ||
      'Evaluate complete product layering with other active ingredients rather than assuming a single ingredient rule applies universally.',
    evidenceLevel,
    sourceReference: spec.sourceReference || buildSourceSummary(sourceKeys),
    sources,
    verificationStatus: spec.verificationStatus || 'reference_curated',
    lastReviewedAt: spec.lastReviewedAt || REVIEW_DATE,
    relatedIngredients: Array.isArray(spec.relatedIngredients) ? spec.relatedIngredients : [],
    isExfoliatingOrStrongActive: Boolean(spec.isExfoliatingOrStrongActive),
    requiresCautionForSensitive: Boolean(spec.requiresCautionForSensitive),
  };
}

module.exports = {
  REVIEW_DATE,
  EVIDENCE_LEVELS,
  EVIDENCE_LEVEL_META,
  SOURCE_LIBRARY,
  buildSources,
  buildSourceSummary,
  normalizeIngredientType,
  makeIngredient,
};
