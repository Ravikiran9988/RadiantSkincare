const MODEL_ROLES = Object.freeze({
  skinType: {
    env: 'HF_SKIN_TYPE_MODEL',
    defaultModel: 'Raveem/SkinSight',
    label: 'Skin type classification',
  },
  skinConcern: {
    env: 'HF_SKIN_CONCERN_MODEL',
    defaultModel: 'LaurianeMD/vit-skin-disease',
    label: 'Skin concern screening',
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
  return /^[A-Za-z0-9._/-]+$/.test(name) ? name : '';
}

function getModelForRole(role) {
  const entry = MODEL_ROLES[role];
  if (!entry) throw new Error('Unknown model role');
  const configured = sanitizeModelName(process.env[entry.env]);
  return configured || entry.defaultModel;
}

function getModelsForRoles(roles = []) {
  return roles.map((role) => ({
    role,
    model: getModelForRole(role),
  }));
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
        : 'unknown'),
  };
}

module.exports = {
  MODEL_ROLES,
  sanitizeModelName,
  getModelForRole,
  getModelsForRoles,
  getProviderName,
  buildModelMeta,
};
