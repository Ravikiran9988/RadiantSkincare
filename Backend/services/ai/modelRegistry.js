const BLOCKED_DISEASE_MODEL_PATTERNS = [
  /vit-skin-disease/i,
  /skin[-_]?disease/i,
  /melanoma/i,
  /skin[-_]?cancer/i,
  /carcinoma/i,
  /\blesion\b/i,
];

const MODEL_ROLES = Object.freeze({
  skinType: {
    env: 'HF_SKIN_TYPE_MODEL',
    defaultModel: 'Raveem/SkinSight',
    label: 'Skin type classification',
  },
  skinConcern: {
    env: 'HF_SKIN_CONCERN_MODEL',
    // Disabled by default: never use a clinical dermatological disease classifier.
    defaultModel: null,
    label: 'Cosmetic skin concern screening',
  },
  skinSignals: {
    env: 'HF_SKIN_SIGNALS_MODEL',
    defaultModel: 'mufasabrownie/glowlytics-skin-models',
    label: 'Skin signals',
  },
  llm: {
    env: 'HF_LLM_MODEL',
    defaultModel: 'meta-llama/Meta-Llama-3-8B-Instruct',
    label: 'Summary explanation',
  },
});

function sanitizeModelName(value) {
  const name = String(value || '').trim();
  if (!name || name.length > 200 || name.includes('..')) return '';
  if (['none', 'null', 'disabled', 'off'].includes(name.toLowerCase())) return '';
  return /^[A-Za-z0-9._/-]+$/.test(name) ? name : '';
}

function isBlockedDiseaseModel(name) {
  if (!name) return false;
  return BLOCKED_DISEASE_MODEL_PATTERNS.some((pattern) => pattern.test(name));
}

function getModelForRole(role) {
  const entry = MODEL_ROLES[role];
  if (!entry) throw new Error('Unknown model role');
  const configured = sanitizeModelName(process.env[entry.env]);
  const chosen = configured || entry.defaultModel || null;
  if (!chosen || isBlockedDiseaseModel(chosen)) return null;
  return chosen;
}

function getModelsForRoles(roles = []) {
  return roles
    .map((role) => ({
      role,
      model: getModelForRole(role),
    }))
    .filter((entry) => Boolean(entry.model));
}

function getProviderName() {
  return 'Hugging Face Inference Providers';
}

function buildModelMeta(roles = [], extra = {}) {
  const models = getModelsForRoles(roles);
  return {
    provider: extra.provider || getProviderName(),
    models,
    version:
      extra.version ||
      (models.length > 0
        ? models.map((m) => `${m.role}:${m.model}`).join(' | ').slice(0, 280)
        : 'none-configured'),
  };
}

module.exports = {
  MODEL_ROLES,
  BLOCKED_DISEASE_MODEL_PATTERNS,
  sanitizeModelName,
  isBlockedDiseaseModel,
  getModelForRole,
  getModelsForRoles,
  getProviderName,
  buildModelMeta,
};
