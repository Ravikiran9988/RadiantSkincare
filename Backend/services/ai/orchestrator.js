const axios = require('axios');
const hfService = require('../hfService');
const { getModelForRole, buildModelMeta } = require('./modelRegistry');
const { analyzeSkinType, KNOWN_SKIN_TYPES } = require('./skinTypeService');
const { analyzeSkinConcerns, mapConcernToCanonical } = require('./skinConcernService');
const { analyzeSkinSignals, emptySignals } = require('./skinSignalsService');
const { SKIN_CONCERNS, ASSESSMENT_STATUSES } = require('../../models/SkinAssessment');

const VALID_ANALYSIS_TYPES = new Set([
  'Complete Skin Analysis',
  'Skin Type',
  'Skin Concerns',
  'Skin Health',
]);

const STATUSES = new Set(ASSESSMENT_STATUSES);
const KNOWN_TYPES = new Set(KNOWN_SKIN_TYPES);
const ALLOWED_CONCERNS = new Set(SKIN_CONCERNS);
const SIGNAL_KEYS = ['hydration', 'structure', 'sunDamage', 'elasticity'];

const AI_DISCLAIMER =
  'AI screening is for informational skincare guidance only and is not a medical diagnosis. Consult a dermatologist for persistent, severe, or medical concerns.';

const AI_LIMITATIONS = [
  'AI observations are non-diagnostic cosmetic screening signals, not medical measurements.',
  'Lighting, camera angle, image quality, filters, and skin preparation can change model outputs.',
  'Confidence values represent model certainty only and are omitted when the model does not provide a valid score.',
  'Model outputs are not reviewed by a human and do not measure clinical skin health.',
];

const ROLE_CONFIG = {
  skinType: { label: 'Skin type analysis', modelRole: 'skinType' },
  skinConcern: { label: 'Skin concern screening', modelRole: 'skinConcern' },
  skinSignals: { label: 'Skin health signal analysis', modelRole: 'skinSignals' },
};

function sanitizeText(value, maxLen = 300) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function sanitizePercent(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 100) return null;
  return Math.round(num * 10) / 10;
}

function sanitizeConfidence01(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 1) return null;
  return Math.round(num * 1000) / 10;
}

function sanitizeOriginalName(name) {
  return String(name || 'upload.jpg').replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 100) || 'upload.jpg';
}

function isUnavailableError(err) {
  if (!err) return true;
  if (err.unavailable === true) return true;
  if (
    [
      'HF_NOT_CONFIGURED',
      'HF_MODEL_UNCONFIGURED',
      'HF_TIMEOUT',
      'HF_AUTH_FAILED',
      'HF_MODEL_UNAVAILABLE',
      'HF_RATE_LIMITED',
      'HF_UPSTREAM_UNAVAILABLE',
      'HF_NETWORK_ERROR',
      'HF_UPSTREAM_ERROR',
      'ECONNABORTED',
      'ECONNREFUSED',
      'ETIMEDOUT',
      'ENOTFOUND',
    ].includes(err.code)
  ) {
    return true;
  }
  return false;
}

function normalizeSignals(raw) {
  const signals = emptySignals();
  if (!raw || typeof raw !== 'object') return signals;
  for (const key of SIGNAL_KEYS) {
    signals[key] = sanitizePercent(raw[key]);
  }
  signals.available = SIGNAL_KEYS.some((key) => signals[key] !== null);
  return signals;
}

function deriveObservations(skinType, concerns) {
  const observations = [];
  if (skinType) observations.push(`AI-estimated skin type pattern: ${skinType}.`);
  for (const concern of concerns) {
    observations.push(
      `Visual features consistent with ${concern.value} (non-diagnostic cosmetic observation).`
    );
  }
  return observations;
}

function buildDeterministicSummary({ status, skinType, concerns, signals, unclassifiedCount }) {
  if (status === 'UNAVAILABLE' || status === 'FAILED') {
    return 'AI skin assessment could not be completed, so no observations were produced or saved.';
  }
  const parts = [];
  if (skinType) parts.push(`estimated skin type pattern: ${skinType}`);
  if (concerns.length > 0) {
    parts.push(`screened concerns: ${concerns.map((c) => c.value).join(', ')}`);
  }
  if (signals.available) {
    parts.push('raw model-reported skin signals are available with the stated limitations');
  }
  if (parts.length === 0) {
    if (unclassifiedCount > 0) {
      return 'The model returned visual output that could not be mapped to supported cosmetic categories. No skin type or concern conclusion was drawn.';
    }
    return 'No supported observation was returned by the model. No conclusion was drawn.';
  }
  const prefix = status === 'PARTIAL' ? 'Partial AI screening result' : 'AI screening summary';
  return `${prefix}: ${parts.join('; ')}. These are non-diagnostic cosmetic observations, not medical findings.`;
}

/**
 * Validates and whitelists an AI result shape before persistence or response.
 * Unknown/unsupported fields are dropped; no scores are invented.
 */
function normalizeAiResult(raw = {}, context = {}) {
  const sourceRaw = raw && typeof raw === 'object' ? raw : {};
  let status = STATUSES.has(sourceRaw.status) ? sourceRaw.status : null;

  let skinType = null;
  let skinTypeUncertain = Boolean(sourceRaw.skinTypeUncertain);
  if (typeof sourceRaw.skinType === 'string') {
    const candidate = sourceRaw.skinType.trim();
    if (KNOWN_TYPES.has(candidate)) skinType = candidate;
    else if (candidate.toLowerCase() === 'uncertain' || candidate.toLowerCase() === 'not sure') {
      skinTypeUncertain = true;
    }
  }
  const skinTypeConfidence = skinType ? sanitizePercent(sourceRaw.skinTypeConfidence) : null;

  const rawConcerns = Array.isArray(sourceRaw.screeningConcerns)
    ? sourceRaw.screeningConcerns
    : Array.isArray(sourceRaw.concerns)
      ? sourceRaw.concerns
      : [];
  const concerns = [];
  const seen = new Set();
  let derivedUnclassified = 0;
  for (const item of rawConcerns) {
    if (!item || typeof item !== 'object') continue;
    const canonical = typeof item.value === 'string' ? item.value : item.canonicalConcern;
    if (typeof canonical === 'string' && ALLOWED_CONCERNS.has(canonical)) {
      if (seen.has(canonical)) continue;
      seen.add(canonical);
      concerns.push({
        value: canonical,
        origin: 'ai_estimated',
        confidence: sanitizePercent(item.confidence),
        rawLabel: sanitizeText(item.rawLabel, 80) || null,
        label: sanitizeText(item.label, 200) || `Visual features consistent with ${canonical} (non-diagnostic screening observation).`,
      });
    } else if (item.classification === 'unclassified' || item.rawLabel) {
      derivedUnclassified += 1;
    }
  }
  const declaredUnclassified = Number.isInteger(sourceRaw.unclassifiedCount)
    ? Math.max(0, sourceRaw.unclassifiedCount)
    : 0;
  let unclassifiedCount = Math.max(declaredUnclassified, derivedUnclassified);

  const skinSignals = normalizeSignals(sourceRaw.skinSignals);

  let observations = [];
  if (Array.isArray(sourceRaw.observations)) {
    observations = sourceRaw.observations
      .map((item) => sanitizeText(typeof item === 'string' ? item : '', 240))
      .filter(Boolean)
      .slice(0, 10);
  }
  if (observations.length === 0) {
    observations = deriveObservations(skinType, concerns);
  }

  const warnings = [];
  if (Array.isArray(sourceRaw.warnings)) {
    for (const w of sourceRaw.warnings) {
      const clean = sanitizeText(typeof w === 'string' ? w : '', 220);
      if (clean && !warnings.includes(clean)) warnings.push(clean);
      if (warnings.length >= 10) break;
    }
  }

  const limitations = [];
  for (const lim of [...AI_LIMITATIONS, ...(Array.isArray(sourceRaw.limitations) ? sourceRaw.limitations : [])]) {
    const clean = sanitizeText(typeof lim === 'string' ? lim : '', 240);
    if (clean && !limitations.includes(clean)) limitations.push(clean);
    if (limitations.length >= 10) break;
  }

  const hasObservations = Boolean(
    skinType || concerns.length > 0 || skinSignals.available || unclassifiedCount > 0
  );

  if (!status) status = hasObservations ? 'COMPLETED' : 'REQUIRES_REVIEW';
  if (['COMPLETED', 'PARTIAL'].includes(status) && !hasObservations) {
    status = 'REQUIRES_REVIEW';
  }
  if (['UNAVAILABLE', 'FAILED'].includes(status)) {
    skinType = null;
    concerns.length = 0;
    unclassifiedCount = 0;
    skinSignals.available = false;
    for (const key of SIGNAL_KEYS) skinSignals[key] = null;
    observations = [];
  }

  const confidenceCandidates = [
    skinTypeConfidence,
    ...concerns.map((c) => c.confidence),
  ].filter((v) => typeof v === 'number');
  const confidence = confidenceCandidates.length > 0 ? Math.max(...confidenceCandidates) : null;

  const explanationRaw = sanitizeText(sourceRaw.explanation, 1500);
  const explanation =
    explanationRaw ||
    buildDeterministicSummary({
      status,
      skinType,
      concerns,
      signals: skinSignals,
      unclassifiedCount,
    });

  return {
    status,
    skinType,
    skinTypeConfidence,
    skinTypeUncertain,
    screeningConcerns: concerns,
    unclassifiedCount,
    skinSignals,
    observations,
    explanation,
    confidence,
    certainty: status === 'COMPLETED' ? 'clear' : status === 'REQUIRES_REVIEW' ? 'insufficient' : 'uncertain',
    source: sanitizeText(context.source || sourceRaw.source || 'huggingface', 60) || 'huggingface',
    modelMeta:
      context.modelMeta ||
      (sourceRaw.modelMeta && typeof sourceRaw.modelMeta === 'object' ? sourceRaw.modelMeta : buildModelMeta(context.roles || [])),
    warnings,
    limitations,
    disclaimer: sanitizeText(sourceRaw.disclaimer, 500) || AI_DISCLAIMER,
    hasObservations,
  };
}

async function callLocalResNetModel1(imageBuffer, originalName, mimeType, skinIssues = '') {
  const model1Url = (process.env.MODEL1_URL || '').trim().replace(/\/+$/, '');
  if (!model1Url) {
    throw new Error('Local model1 URL is not configured');
  }
  if (!/^https?:\/\//i.test(model1Url)) {
    throw new Error('Local model1 URL is invalid');
  }

  const form = new FormData();
  const blob = new Blob([imageBuffer], { type: mimeType || 'image/jpeg' });
  form.append('image', blob, sanitizeOriginalName(originalName));
  if (typeof skinIssues === 'string' && skinIssues.trim()) {
    form.append('skinIssues', sanitizeText(skinIssues, 300));
  }

  const timeoutRaw = Number(process.env.MODEL1_TIMEOUT_MS);
  const timeout = Number.isFinite(timeoutRaw) && timeoutRaw >= 1000 ? Math.min(timeoutRaw, 30000) : 20000;
  const response = await axios.post(`${model1Url}/api/submit`, form, { timeout });
  const data = response?.data && typeof response.data === 'object' ? response.data : {};
  const rawLabel = sanitizeText(
    typeof data.prediction_label === 'string'
      ? data.prediction_label
      : typeof data.disease === 'string'
        ? data.disease
        : '',
    80
  );
  const canonicalConcern = rawLabel ? mapConcernToCanonical(rawLabel) : null;
  let confidence = null;
  if (data.confidence !== null && data.confidence !== undefined && data.confidence !== '') {
    const num = Number(data.confidence);
    if (Number.isFinite(num)) {
      if (num >= 0 && num <= 1) confidence = sanitizeConfidence01(num);
      else if (num > 1 && num <= 100) confidence = Math.round(num * 10) / 10;
    }
  }

  const screeningConcerns = [];
  if (canonicalConcern) {
    screeningConcerns.push({
      value: canonicalConcern,
      canonicalConcern,
      origin: 'ai_estimated',
      confidence,
      rawLabel: rawLabel || null,
      classification: 'supported',
      label: `Visual features consistent with ${canonicalConcern} (non-diagnostic screening observation).`,
    });
  }

  const raw = {
    status: canonicalConcern ? 'COMPLETED' : rawLabel ? 'REQUIRES_REVIEW' : 'REQUIRES_REVIEW',
    skinType: null,
    skinTypeConfidence: null,
    screeningConcerns,
    unclassifiedCount: rawLabel && !canonicalConcern ? 1 : 0,
    skinSignals: emptySignals(),
    source: 'model1-resnet50',
    warnings: [],
    disclaimer: AI_DISCLAIMER,
  };
  return normalizeAiResult(raw, {
    source: 'model1-resnet50',
    modelMeta: {
      provider: 'Optional local ResNet50 adapter',
      models: [{ role: 'screeningConcern', model: 'model1-resnet50' }],
      version: 'model1-resnet50',
    },
    roles: [],
  });
}

function outcomeFailure(role, err) {
  return {
    ok: false,
    role,
    unavailable: isUnavailableError(err),
    unconfigured: err?.code === 'HF_MODEL_UNCONFIGURED',
    label: ROLE_CONFIG[role]?.label || role,
  };
}

async function runRole(role, imageBuffer, mimeType) {
  try {
    const configuredModel = getModelForRole(role);
    if (!configuredModel) {
      return {
        ok: false,
        role,
        unavailable: true,
        unconfigured: true,
        label: ROLE_CONFIG[role]?.label || role,
      };
    }
    if (role === 'skinType') {
      const res = await analyzeSkinType(imageBuffer, mimeType);
      return { ok: true, role, result: res };
    }
    if (role === 'skinConcern') {
      const res = await analyzeSkinConcerns(imageBuffer, mimeType);
      return { ok: true, role, result: Array.isArray(res) ? res : [] };
    }
    if (role === 'skinSignals') {
      const res = await analyzeSkinSignals(imageBuffer, mimeType);
      return { ok: true, role, result: res };
    }
    throw new Error('Unsupported analysis role');
  } catch (err) {
    return outcomeFailure(role, err);
  }
}

function rolesForAnalysisType(analysisType) {
  if (analysisType === 'Complete Skin Analysis') return ['skinType', 'skinConcern', 'skinSignals'];
  if (analysisType === 'Skin Type') return ['skinType'];
  if (analysisType === 'Skin Concerns') return ['skinConcern'];
  if (analysisType === 'Skin Health') return ['skinSignals'];
  return [];
}

/**
 * Runs the configured cosmetic vision screening pipeline with explicit outcome
 * states. It never fabricates observations or returns success when all
 * requested model tasks fail.
 */
async function runSkinAnalysis({
  imageBuffer,
  mimeType,
  originalName = 'upload.jpg',
  analysisType = 'Complete Skin Analysis',
  skinIssues = '',
} = {}) {
  if (!VALID_ANALYSIS_TYPES.has(analysisType)) {
    const err = new Error('Invalid analysisType');
    err.statusCode = 400;
    throw err;
  }
  if (!Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
    const err = new Error('Image buffer is required');
    err.statusCode = 400;
    throw err;
  }

  const hasHf = Boolean(hfService.getHfToken());
  const hasModel1 = Boolean((process.env.MODEL1_URL || '').trim());

  if (!hasHf && !hasModel1) {
    return normalizeAiResult(
      {
        status: 'UNAVAILABLE',
        source: 'unconfigured',
        warnings: ['AI analysis service is not configured on the server.'],
      },
      {
        source: 'unconfigured',
        modelMeta: {
          provider: 'Not configured',
          models: [],
          version: 'unconfigured',
        },
        roles: [],
      }
    );
  }

  if (!hasHf && hasModel1) {
    try {
      return await callLocalResNetModel1(imageBuffer, originalName, mimeType, skinIssues);
    } catch {
      return normalizeAiResult(
        {
          status: 'UNAVAILABLE',
          source: 'model1-resnet50',
          warnings: ['Local screening model is temporarily unavailable.'],
        },
        {
          source: 'model1-resnet50',
          modelMeta: {
            provider: 'Optional local ResNet50 adapter',
            models: [{ role: 'screeningConcern', model: 'model1-resnet50' }],
            version: 'model1-resnet50',
          },
        }
      );
    }
  }

  const roles = rolesForAnalysisType(analysisType);
  const outcomes = await Promise.all(roles.map((role) => runRole(role, imageBuffer, mimeType)));
  const warnings = [];
  let successes = 0;
  let failureUnavailable = 0;
  let failureOther = 0;
  let unusable = 0;

  let skinType = null;
  let skinTypeConfidence = null;
  let skinTypeUncertain = false;
  let screeningConcerns = [];
  let unclassifiedCount = 0;
  let skinSignals = emptySignals();

  for (const outcome of outcomes) {
    if (!outcome.ok) {
      if (outcome.unconfigured) {
        failureUnavailable += 1;
        warnings.push(
          `${outcome.label} is currently disabled because no validated cosmetic model is configured; use manual notes or the Manual Skin Assessment instead.`
        );
      } else if (outcome.unavailable) {
        failureUnavailable += 1;
        warnings.push(`${outcome.label} is temporarily unavailable.`);
      } else {
        failureOther += 1;
        warnings.push(`${outcome.label} could not be completed.`);
      }
      continue;
    }

    if (outcome.role === 'skinType') {
      const res = outcome.result || {};
      if (res.recognized && KNOWN_TYPES.has(res.skinType)) {
        skinType = res.skinType;
        skinTypeConfidence = sanitizePercent(res.confidence);
        successes += 1;
      } else {
        unusable += 1;
        skinTypeUncertain = true;
        warnings.push('Skin type analysis did not return a recognized skin type.');
      }
    } else if (outcome.role === 'skinConcern') {
      const items = Array.isArray(outcome.result) ? outcome.result : [];
      const supported = items.filter(
        (item) =>
          item &&
          item.classification === 'supported' &&
          ALLOWED_CONCERNS.has(item.canonicalConcern)
      );
      const unknownCount = items.filter(
        (item) => item && (item.classification === 'unclassified' || !ALLOWED_CONCERNS.has(item.canonicalConcern))
      ).length;
      unclassifiedCount += unknownCount;
      if (supported.length > 0) {
        screeningConcerns = supported;
        successes += 1;
        if (unknownCount > 0) {
          warnings.push(
            'Some model outputs could not be mapped to cosmetic concern categories and were treated as unclassified.'
          );
        }
      } else {
        unusable += 1;
        warnings.push(
          unknownCount > 0
            ? 'Skin concern screening returned unclassified visual output only.'
            : 'Skin concern screening did not return a supported observation.'
        );
      }
    } else if (outcome.role === 'skinSignals') {
      const res = normalizeSignals(outcome.result);
      if (res.available) {
        skinSignals = res;
        successes += 1;
      } else {
        unusable += 1;
        warnings.push('Skin health signal analysis did not return a supported observation.');
      }
    }
  }

  if (successes === 0) {
    if (hasModel1) {
      try {
        const fallback = await callLocalResNetModel1(
          imageBuffer,
          originalName,
          mimeType,
          skinIssues
        );
        return normalizeAiResult(
          {
            ...fallback,
            warnings: [...new Set([...warnings, ...fallback.warnings, 'Used local ResNet50 model1 fallback.'])],
          },
          {
            source: 'model1-resnet50',
            modelMeta: fallback.modelMeta,
            roles: [],
          }
        );
      } catch {
        warnings.push('Local ResNet50 fallback is temporarily unavailable.');
      }
    }

    let status = 'REQUIRES_REVIEW';
    if (failureOther > 0) status = 'FAILED';
    else if (failureUnavailable > 0) status = 'UNAVAILABLE';

    return normalizeAiResult(
      {
        status,
        source: 'huggingface',
        warnings,
        skinTypeUncertain: true,
        unclassifiedCount: status === 'REQUIRES_REVIEW' ? unclassifiedCount : 0,
      },
      {
        source: 'huggingface',
        modelMeta: buildModelMeta(roles),
        roles,
      }
    );
  }

  const status = successes === roles.length ? 'COMPLETED' : 'PARTIAL';
  return normalizeAiResult(
    {
      status,
      skinType,
      skinTypeConfidence,
      skinTypeUncertain: !skinType,
      screeningConcerns,
      unclassifiedCount,
      skinSignals,
      source: 'huggingface',
      warnings,
      disclaimer: AI_DISCLAIMER,
    },
    {
      source: 'huggingface',
      modelMeta: buildModelMeta(roles),
      roles,
    }
  );
}

module.exports = {
  runSkinAnalysis,
  normalizeAiResult,
  normalizeSignals,
  VALID_ANALYSIS_TYPES,
  VALID_STATUSES: STATUSES,
  AI_DISCLAIMER,
  AI_LIMITATIONS,
  callLocalResNetModel1,
  getModelForRole,
};
