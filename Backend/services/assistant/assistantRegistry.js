/**
 * The single source of truth for the three persistent RAG assistants.
 *
 * This registry is deliberately small and data-only. Retrieval, prompt
 * construction, personal-context loading, and conversation APIs all consume
 * it so a new assistant cannot accidentally inherit another assistant's
 * permissions.
 */
const ASSISTANT_IDS = Object.freeze(['skin', 'hair', 'beauty']);

const ASSISTANT_REGISTRY = Object.freeze({
  skin: Object.freeze({
    id: 'skin',
    displayName: 'AI Skin Assistant',
    promptVersion: 'V4',
    evaluationDataset: 'skinAssistantEvalDataset.json',
    allowedCareDomains: Object.freeze(['skin', 'both']),
    allowedKnowledgeDomains: Object.freeze([
      'skincare', 'ingredients', 'compatibility', 'assessment_guidance',
      'routine_guidance', 'product_formulation', 'safety_guidance',
      'published_education', 'beauty_general',
    ]),
    personalContext: Object.freeze(['skinProfile', 'skincarePlan', 'skincareRoutines', 'relevantShelf', 'activeGoals']),
  }),
  hair: Object.freeze({
    id: 'hair',
    displayName: 'AI Hair Assistant',
    promptVersion: 'V4',
    evaluationDataset: 'hairAssistantEvalDataset.json',
    allowedCareDomains: Object.freeze(['hair', 'both']),
    allowedKnowledgeDomains: Object.freeze([
      'haircare', 'ingredients', 'compatibility', 'assessment_guidance',
      'routine_guidance', 'product_formulation', 'safety_guidance',
      'published_education', 'beauty_general',
    ]),
    personalContext: Object.freeze(['hairProfile', 'haircarePlan', 'haircareRoutines', 'relevantShelf', 'activeGoals']),
  }),
  beauty: Object.freeze({
    id: 'beauty',
    displayName: 'AI Beauty Assistant',
    promptVersion: 'V4',
    evaluationDataset: 'beautyAssistantEvalDataset.json',
    allowedCareDomains: Object.freeze(['skin', 'hair', 'both', 'general']),
    allowedKnowledgeDomains: Object.freeze([
      'beauty_general', 'skincare', 'haircare', 'ingredients', 'compatibility',
      'assessment_guidance', 'routine_guidance', 'product_formulation',
      'safety_guidance', 'published_education',
    ]),
    personalContext: Object.freeze([
      'skinProfile', 'hairProfile', 'skincarePlan', 'haircarePlan',
      'skincareRoutines', 'haircareRoutines', 'relevantShelf', 'activeGoals',
    ]),
  }),
});

function isAssistantId(value) {
  return typeof value === 'string' && ASSISTANT_IDS.includes(value.trim().toLowerCase());
}

function normalizeAssistantId(value) {
  const candidate = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return isAssistantId(candidate) ? candidate : 'beauty';
}

function getAssistantConfig(value) {
  return ASSISTANT_REGISTRY[normalizeAssistantId(value)];
}

function explicitScopes(item) {
  const metadata = item?.metadata && typeof item.metadata === 'object' ? item.metadata : {};
  const raw = item?.assistantScopes || metadata.assistantScopes;
  return Array.isArray(raw) ? raw.map((scope) => String(scope).toLowerCase()) : [];
}

function inferredCareDomain(item) {
  const metadata = item?.metadata && typeof item.metadata === 'object' ? item.metadata : {};
  const raw = metadata.careDomain || metadata.contentDomain || metadata.academy || '';
  if (raw === 'skincare' || raw === 'skin') return 'skin';
  if (raw === 'haircare' || raw === 'hair' || raw === 'scalp') return 'hair';
  if (raw === 'both' || raw === 'beauty' || raw === 'general') return raw === 'both' ? 'both' : 'general';
  if (item?.domain === 'skincare') return 'skin';
  if (item?.domain === 'haircare') return 'hair';
  if (item?.domain === 'beauty_general' || item?.domain === 'safety_guidance') return 'general';
  return '';
}

/**
 * Strict allowlist used before BM25, FTS, exact matching, or reranking.
 * A specialist never receives an item with unknown care scope. Beauty still
 * requires a declared scope or an explicitly shared/general domain.
 */
function isKnowledgeAllowedForAssistant(item, assistantId, { detectedDomain = '' } = {}) {
  const mode = normalizeAssistantId(assistantId);
  const config = ASSISTANT_REGISTRY[mode];
  const domain = String(item?.domain || '').toLowerCase();
  if (!config.allowedKnowledgeDomains.includes(domain)) return false;

  const scopes = explicitScopes(item);
  if (scopes.length > 0) {
    if (!scopes.includes(mode)) return false;
    if (mode !== 'beauty' && scopes.includes(mode)) return true;
  }

  const careDomain = inferredCareDomain(item);
  if (mode === 'skin') {
    if (careDomain === 'hair') return false;
    if (careDomain === 'skin' || careDomain === 'both' || careDomain === 'general') return true;
    return false;
  }
  if (mode === 'hair') {
    if (careDomain === 'skin') return false;
    if (careDomain === 'hair' || careDomain === 'both' || careDomain === 'general') return true;
    return false;
  }

  // Beauty is cross-domain, but only when the query is cross-domain or the
  // record is genuinely shared/general. This prevents every specialist guide
  // from becoming context on every beauty question.
  if (careDomain === 'general' || careDomain === 'both') return true;
  if (detectedDomain === 'skincare' && careDomain === 'skin') return true;
  if (detectedDomain === 'haircare' && careDomain === 'hair') return true;
  if (detectedDomain === 'beauty_general' || detectedDomain === 'compatibility') {
    return careDomain === 'skin' || careDomain === 'hair';
  }
  return false;
}

function isProductAllowedForAssistant(product, assistantId, { detectedDomain = '' } = {}) {
  const domain = String(product?.domain || '').toLowerCase();
  return isKnowledgeAllowedForAssistant({
    domain: domain === 'haircare' ? 'haircare' : domain === 'skincare' ? 'skincare' : 'product_formulation',
    metadata: { careDomain: domain === 'haircare' ? 'hair' : domain === 'skincare' ? 'skin' : 'general' },
  }, assistantId, { detectedDomain });
}

module.exports = {
  ASSISTANT_IDS,
  ASSISTANT_REGISTRY,
  isAssistantId,
  normalizeAssistantId,
  getAssistantConfig,
  isKnowledgeAllowedForAssistant,
  isProductAllowedForAssistant,
};
