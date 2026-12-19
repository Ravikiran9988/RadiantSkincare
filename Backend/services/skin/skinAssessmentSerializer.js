const { SKIN_CONCERNS, ASSESSMENT_ORIGINS } = require('../../models/SkinAssessment');
const { clampConfidence } = require('./skinProfileService');

function toPlain(doc) {
  if (!doc) return null;
  return typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
}

function sanitizeString(value, maxLen = 500) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeConfidence(value) {
  return clampConfidence(value);
}

function sanitizeStringArray(value, maxItems = 20, maxLen = 500) {
  if (!Array.isArray(value)) return [];
  const result = [];
  for (const item of value) {
    const clean = sanitizeString(item, maxLen);
    if (clean && !result.includes(clean)) result.push(clean);
    if (result.length >= maxItems) break;
  }
  return result;
}

function normalizeSignalsForOutput(raw) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const signals = {
    hydration: sanitizeConfidence(source.hydration),
    structure: sanitizeConfidence(source.structure),
    sunDamage: sanitizeConfidence(source.sunDamage),
    elasticity: sanitizeConfidence(source.elasticity),
  };
  signals.available = Object.values(signals).some((v) => typeof v === 'number');
  return signals;
}

function serializeAssessment(doc) {
  const raw = toPlain(doc);
  if (!raw) return null;
  const resultRaw = raw.result && typeof raw.result === 'object' ? raw.result : {};
  const skinTypeObj = resultRaw.skinType && typeof resultRaw.skinType === 'object'
    ? resultRaw.skinType
    : { value: null, origin: 'unknown', confidence: null, uncertain: true };
  const skinTypeValue =
    typeof skinTypeObj.value === 'string' && skinTypeObj.value !== 'Uncertain'
      ? skinTypeObj.value
      : null;
  const concerns = (Array.isArray(resultRaw.concerns) ? resultRaw.concerns : [])
    .filter((c) => c && SKIN_CONCERNS.includes(c.value))
    .map((c) => ({
      value: c.value,
      canonicalConcern: c.value,
      origin: ASSESSMENT_ORIGINS.includes(c.origin) ? c.origin : 'ai_estimated',
      confidence: sanitizeConfidence(c.confidence),
      classification: 'supported',
      label: `Visual features consistent with ${c.value} (non-diagnostic cosmetic observation).`,
    }));
  const signals = normalizeSignalsForOutput(resultRaw.signals || raw.skinSignals);
  const imageRaw = raw.image && typeof raw.image === 'object' ? raw.image : {};
  const consentRaw = raw.consent && typeof raw.consent === 'object' ? raw.consent : {};
  const inputRaw = raw.input && typeof raw.input === 'object' ? raw.input : {};
  const selfReportedRaw =
    inputRaw.selfReported && typeof inputRaw.selfReported === 'object' ? inputRaw.selfReported : {};
  const modelMetaRaw = raw.modelMeta && typeof raw.modelMeta === 'object' ? raw.modelMeta : {};
  const models = (Array.isArray(modelMetaRaw.models) ? modelMetaRaw.models : []).map((m) => ({
    role: sanitizeString(m?.role, 40),
    model: sanitizeString(m?.model, 160),
  }));
  const id = String(raw._id || raw.id || '');
  const createdAt = raw.createdAt || null;
  const updatedAt = raw.updatedAt || null;
  const completedAt = raw.completedAt || null;
  const status = raw.status || 'REQUIRES_REVIEW';
  const method = raw.method || 'manual';
  const origin = method === 'manual' ? 'manual_estimated' : 'ai_estimated';
  const warnings = sanitizeStringArray(resultRaw.warnings || raw.warnings, 20, 300);
  const limitations = sanitizeStringArray(resultRaw.limitations || raw.limitations, 20, 300);
  const disclaimer = sanitizeString(resultRaw.disclaimer || raw.disclaimer, 600);
  const explanation = sanitizeString(resultRaw.explanation || raw.explanation, 2000);
  const observations = sanitizeStringArray(resultRaw.observations, 20, 400);
  const conflicts = sanitizeStringArray(resultRaw.conflicts, 10, 300);
  const sensitivityRaw = resultRaw.sensitivity;
  const sensitivity =
    sensitivityRaw && typeof sensitivityRaw === 'object' && sensitivityRaw.value
      ? {
          value: sensitivityRaw.value,
          origin: ASSESSMENT_ORIGINS.includes(sensitivityRaw.origin)
            ? sensitivityRaw.origin
            : 'unknown',
          confidence: sanitizeConfidence(sensitivityRaw.confidence),
        }
      : null;

  const result = {
    skinType: {
      value: skinTypeValue,
      displayValue: skinTypeValue || 'Uncertain',
      origin: ASSESSMENT_ORIGINS.includes(skinTypeObj.origin)
        ? skinTypeObj.origin
        : skinTypeValue
          ? origin
          : 'unknown',
      confidence: skinTypeValue ? sanitizeConfidence(skinTypeObj.confidence) : null,
      uncertain: Boolean(skinTypeObj.uncertain) || !skinTypeValue,
    },
    concerns,
    unclassifiedCount: Number.isInteger(resultRaw.unclassifiedCount)
      ? Math.max(0, resultRaw.unclassifiedCount)
      : 0,
    signals,
    observations,
    sensitivity,
    explanation,
    conflicts,
  };

  return {
    id,
    assessmentId: id,
    method,
    status,
    analysisType: raw.analysisType || (method === 'manual' ? 'Manual Skin Self-Check' : 'Complete Skin Analysis'),
    certainty: raw.certainty || 'unknown',
    confidence: sanitizeConfidence(raw.confidence),
    source: raw.source || (method === 'manual' ? 'manual-rules' : 'huggingface'),
    modelMeta: {
      provider: sanitizeString(modelMetaRaw.provider, 80) || 'Radiant Skincare deterministic rules',
      version: sanitizeString(modelMetaRaw.version, 300) || 'manual-rules-v1',
      models,
    },
    origin,
    createdAt,
    updatedAt,
    completedAt,
    input: {
      notes: sanitizeString(inputRaw.notes, 500),
      selfReported: {
        skinType: sanitizeString(selfReportedRaw.skinType, 40),
        concerns: sanitizeStringArray(selfReportedRaw.concerns, 20, 80),
        sensitivity: sanitizeString(selfReportedRaw.sensitivity, 20),
      },
      answers: inputRaw.answers && typeof inputRaw.answers === 'object' ? inputRaw.answers : null,
    },
    result,
    // Flattened fields retained for UI/backward-compatible result rendering.
    skinType: skinTypeValue,
    skinTypeDisplay: skinTypeValue || 'Uncertain',
    skinTypeOrigin: result.skinType.origin,
    skinTypeConfidence: result.skinType.confidence,
    skinTypeUncertain: result.skinType.uncertain,
    confidence: sanitizeConfidence(raw.confidence),
    screeningConcerns: concerns,
    skinSignals: signals,
    observations,
    explanation,
    warnings,
    limitations,
    disclaimer,
    image: {
      provided: Boolean(imageRaw.provided),
      format: imageRaw.format || null,
      mimeType: imageRaw.mimeType || null,
      sizeBytes: Number.isFinite(Number(imageRaw.sizeBytes)) ? Number(imageRaw.sizeBytes) : null,
      width: Number.isFinite(Number(imageRaw.width)) ? Number(imageRaw.width) : null,
      height: Number.isFinite(Number(imageRaw.height)) ? Number(imageRaw.height) : null,
      sha256: imageRaw.sha256 || null,
      originalName: imageRaw.originalName || null,
      qualityWarnings: sanitizeStringArray(imageRaw.qualityWarnings, 10, 80),
      retained: Boolean(imageRaw.retained),
      retentionUntil: imageRaw.retentionUntil || null,
      deletedAt: imageRaw.deletedAt || null,
    },
    consent: {
      given: Boolean(consentRaw.given),
      givenAt: consentRaw.givenAt || null,
      version: consentRaw.version || null,
      provider: consentRaw.provider || null,
    },
    saved: true,
  };
}

/**
 * Ensures any persisted or returned assessment object cannot leak private storage
 * keys, user ownership internals, or unknown fields.
 */
function sanitizeAssessmentForClient(doc) {
  return serializeAssessment(doc);
}

function buildStoredAiResult(normalized) {
  const result = normalized || {};
  return {
    skinType: {
      value: result.skinType || null,
      origin: result.skinType ? 'ai_estimated' : 'unknown',
      confidence: result.skinTypeConfidence ?? null,
      uncertain: Boolean(result.skinTypeUncertain) || !result.skinType,
    },
    concerns: (Array.isArray(result.screeningConcerns) ? result.screeningConcerns : [])
      .filter((c) => c && SKIN_CONCERNS.includes(c.value || c.canonicalConcern))
      .map((c) => ({
        value: c.value || c.canonicalConcern,
        origin: 'ai_estimated',
        confidence: sanitizeConfidence(c.confidence),
        rawLabel: sanitizeString(c.rawLabel, 80) || null,
      })),
    unclassifiedCount: Number.isInteger(result.unclassifiedCount) ? result.unclassifiedCount : 0,
    signals: normalizeSignalsForOutput(result.skinSignals),
    observations: sanitizeStringArray(result.observations, 20, 400),
    explanation: sanitizeString(result.explanation, 2000),
    conflicts: [],
    warnings: sanitizeStringArray(result.warnings, 20, 300),
    limitations: sanitizeStringArray(result.limitations, 20, 300),
    disclaimer: sanitizeString(result.disclaimer, 600),
  };
}

function buildStoredManualResult(result) {
  const source = result || {};
  return {
    skinType: {
      value: source.skinType || 'Uncertain',
      origin: 'manual_estimated',
      confidence: null,
      uncertain: !source.skinType || source.skinType === 'Uncertain',
    },
    concerns: (Array.isArray(source.concerns) ? source.concerns : [])
      .filter((c) => c && SKIN_CONCERNS.includes(c.value))
      .map((c) => ({
        value: c.value,
        origin: 'self_reported',
        confidence: null,
        rawLabel: null,
      })),
    unclassifiedCount: 0,
    signals: { hydration: null, structure: null, sunDamage: null, elasticity: null, available: false },
    observations: sanitizeStringArray(source.observations, 20, 400),
    sensitivity: source.sensitivity?.value
      ? {
          value: source.sensitivity.value,
          origin: 'manual_estimated',
          confidence: null,
        }
      : undefined,
    explanation: sanitizeString(source.explanation, 2000),
    conflicts: sanitizeStringArray(source.conflicts, 10, 300),
    warnings: sanitizeStringArray(source.warnings, 20, 300),
    limitations: sanitizeStringArray(source.limitations, 20, 300),
    disclaimer: sanitizeString(source.disclaimer, 600),
  };
}

function sameJson(a, b) {
  return JSON.stringify(a || null) === JSON.stringify(b || null);
}

function concernMap(concerns) {
  const map = new Map();
  for (const c of Array.isArray(concerns) ? concerns : []) {
    if (c && c.value && !map.has(c.value)) map.set(c.value, c);
  }
  return map;
}

/**
 * Compares two already-serialized assessments. Reports observed differences and
 * possible methodological/image-condition explanations without clinical claims.
 */
function compareAssessments(from, to) {
  const a = serializeAssessment(from) || from;
  const b = serializeAssessment(to) || to;
  if (!a || !b) throw new Error('Two assessments are required for comparison');

  const concernsA = concernMap(a.result?.concerns || a.screeningConcerns);
  const concernsB = concernMap(b.result?.concerns || b.screeningConcerns);
  const added = [...concernsB.values()].filter((c) => !concernsA.has(c.value));
  const removed = [...concernsA.values()].filter((c) => !concernsB.has(c.value));
  const originChanged = [];
  for (const [value, cb] of concernsB.entries()) {
    const ca = concernsA.get(value);
    if (ca && ca.origin !== cb.origin) {
      originChanged.push({ value, fromOrigin: ca.origin, toOrigin: cb.origin });
    }
  }

  const skinTypeA = a.result?.skinType?.value || a.skinType || null;
  const skinTypeB = b.result?.skinType?.value || b.skinType || null;
  const skinTypeOriginA = a.result?.skinType?.origin || a.skinTypeOrigin || 'unknown';
  const skinTypeOriginB = b.result?.skinType?.origin || b.skinTypeOrigin || 'unknown';
  const methodChanged = a.method !== b.method;
  const originSet = new Set([
    ...(a.result?.concerns || []).map((c) => c.origin),
    a.result?.skinType?.origin,
    ...(b.result?.concerns || []).map((c) => c.origin),
    b.result?.skinType?.origin,
  ].filter(Boolean));
  const mixedOrigins = originSet.size > 1;
  const modelChanged = !sameJson(a.modelMeta?.models, b.modelMeta?.models) ||
    a.modelMeta?.version !== b.modelMeta?.version;
  const imageA = a.image || {};
  const imageB = b.image || {};
  const imageChanged =
    Boolean(imageA.provided || imageB.provided) &&
    (imageA.provided !== imageB.provided ||
      imageA.width !== imageB.width ||
      imageA.height !== imageB.height ||
      imageA.sizeBytes !== imageB.sizeBytes ||
      imageA.format !== imageB.format ||
      !sameJson(imageA.qualityWarnings, imageB.qualityWarnings));
  const confidenceChanged = (a.confidence ?? null) !== (b.confidence ?? null);

  const caveats = [];
  if (methodChanged) {
    caveats.push('Assessment methods differ; recorded differences may reflect the method rather than the skin.');
  }
  if (mixedOrigins || skinTypeOriginA !== skinTypeOriginB) {
    caveats.push('Observation origins differ (self-reported, rule-estimated, or AI-estimated); compare origins before interpreting differences.');
  }
  if (modelChanged) {
    caveats.push('AI model versions or the set of models differed; outputs may not be directly comparable.');
  }
  if (imageChanged) {
    caveats.push('Photo dimensions, format, file size, or quality flags differed; lighting and capture conditions are not measured and may affect AI observations.');
  }
  if (confidenceChanged) {
    caveats.push('Reported model confidence differs; confidence indicates model certainty only, not skin health.');
  }

  return {
    from: {
      id: a.id,
      date: a.createdAt,
      method: a.method,
      status: a.status,
      origin: a.origin,
      modelVersion: a.modelMeta?.version || null,
      modelModels: a.modelMeta?.models || [],
    },
    to: {
      id: b.id,
      date: b.createdAt,
      method: b.method,
      status: b.status,
      origin: b.origin,
      modelVersion: b.modelMeta?.version || null,
      modelModels: b.modelMeta?.models || [],
    },
    changes: {
      skinType: {
        from: skinTypeA,
        to: skinTypeB,
        fromOrigin: skinTypeOriginA,
        toOrigin: skinTypeOriginB,
        changed: skinTypeA !== skinTypeB,
      },
      concerns: {
        added: added.map((c) => ({ value: c.value, origin: c.origin, confidence: c.confidence ?? null })),
        removed: removed.map((c) => ({ value: c.value, origin: c.origin, confidence: c.confidence ?? null })),
        originChanged,
      },
      confidence: {
        from: a.confidence ?? null,
        to: b.confidence ?? null,
        changed: confidenceChanged,
      },
      status: { from: a.status, to: b.status, changed: a.status !== b.status },
      method: { from: a.method, to: b.method, changed: methodChanged },
      modelVersion: {
        from: a.modelMeta?.version || null,
        to: b.modelMeta?.version || null,
        fromModels: a.modelMeta?.models || [],
        toModels: b.modelMeta?.models || [],
        changed: modelChanged,
      },
      imageConditions: {
        from: {
          provided: Boolean(imageA.provided),
          width: imageA.width ?? null,
          height: imageA.height ?? null,
          sizeBytes: imageA.sizeBytes ?? null,
          format: imageA.format ?? null,
          qualityWarnings: imageA.qualityWarnings || [],
        },
        to: {
          provided: Boolean(imageB.provided),
          width: imageB.width ?? null,
          height: imageB.height ?? null,
          sizeBytes: imageB.sizeBytes ?? null,
          format: imageB.format ?? null,
          qualityWarnings: imageB.qualityWarnings || [],
        },
        changed: imageChanged,
        lightingMeasured: false,
      },
    },
    caveats,
    notice:
      'This comparison lists recorded differences between two non-clinical assessments. It is not a clinical progress measure. Consider method, origin, model, confidence, and photo-condition caveats above.',
  };
}

module.exports = {
  serializeAssessment,
  sanitizeAssessmentForClient,
  buildStoredAiResult,
  buildStoredManualResult,
  compareAssessments,
  sanitizeString,
  sanitizeConfidence,
  sanitizeStringArray,
};
