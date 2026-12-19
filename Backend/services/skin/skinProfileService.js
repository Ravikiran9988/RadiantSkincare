const {
  SKIN_TYPES,
  SKIN_CONCERNS,
  SENSITIVITY_VALUES,
  FITZPATRICK_TYPES,
  UNDERTONES,
  CLIMATE_VALUES,
} = require('../../models/SkinProfile');

const ORIGIN_LABELS = {
  self_reported: 'Self-reported',
  manual_estimated: 'Manual questionnaire estimate',
  ai_estimated: 'AI-estimated',
  unknown: 'Not set',
};

function clampConfidence(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 100) return null;
  return Math.round(num * 10) / 10;
}

function normalizeOriginField(field, fallbackValue) {
  const obj = field && typeof field === 'object' ? field : {};
  return {
    value: obj.value !== undefined && obj.value !== null ? obj.value : fallbackValue,
    origin: obj.origin || 'unknown',
    confidence: clampConfidence(obj.confidence),
    sourceAssessmentId: obj.sourceAssessmentId ? String(obj.sourceAssessmentId) : null,
    updatedAt: obj.updatedAt || null,
  };
}

function serializeProfile(doc) {
  if (!doc) return null;
  const raw = typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
  const history = Array.isArray(raw.history) ? raw.history : [];
  return {
    id: String(raw._id || raw.id || ''),
    skinType: normalizeOriginField(raw.skinType, 'Uncertain'),
    concerns: (Array.isArray(raw.concerns) ? raw.concerns : []).map((c) => ({
      value: c.value,
      origin: c.origin || 'unknown',
      confidence: clampConfidence(c.confidence),
      sourceAssessmentId: c.sourceAssessmentId ? String(c.sourceAssessmentId) : null,
      updatedAt: c.updatedAt || null,
    })),
    sensitivity: normalizeOriginField(raw.sensitivity, 'Unknown'),
    fitzpatrickType: normalizeOriginField(raw.fitzpatrickType, ''),
    undertone: normalizeOriginField(raw.undertone, ''),
    climate: normalizeOriginField(raw.climate, ''),
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    history: history.slice(-20).map((entry) => ({
      changedAt: entry.changedAt || null,
      changeSource: entry.changeSource || 'profile_update',
      assessmentId: entry.assessmentId ? String(entry.assessmentId) : null,
      snapshot: entry.snapshot || null,
    })),
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,
  };
}

function hasProfileData(doc) {
  if (!doc) return false;
  const raw = typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
  if (raw.notes && String(raw.notes).trim()) return true;
  const fields = ['skinType', 'sensitivity', 'fitzpatrickType', 'undertone', 'climate'];
  for (const field of fields) {
    const origin = raw[field]?.origin;
    if (origin && origin !== 'unknown') return true;
  }
  return Array.isArray(raw.concerns) && raw.concerns.length > 0;
}

function buildProfileSnapshot(doc) {
  const serialized = serializeProfile(doc);
  if (!serialized) return null;
  return {
    skinType: serialized.skinType,
    concerns: serialized.concerns,
    sensitivity: serialized.sensitivity,
    fitzpatrickType: serialized.fitzpatrickType,
    undertone: serialized.undertone,
    climate: serialized.climate,
    notes: serialized.notes,
  };
}

function validateProfileInput(body) {
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const errors = {};
  const data = {};
  const allowedKeys = [
    'skinType',
    'concerns',
    'sensitivity',
    'fitzpatrickType',
    'undertone',
    'climate',
    'notes',
  ];
  let provided = 0;

  if (Object.prototype.hasOwnProperty.call(input, 'skinType')) {
    provided += 1;
    const value = typeof input.skinType === 'string' ? input.skinType.trim() : '';
    if (!SKIN_TYPES.includes(value)) {
      errors.skinType = `Skin type must be one of: ${SKIN_TYPES.join(', ')}`;
    } else {
      data.skinType = value;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'concerns')) {
    provided += 1;
    if (!Array.isArray(input.concerns)) {
      errors.concerns = 'Concerns must be an array';
    } else {
      const cleaned = [];
      let invalid = false;
      for (const item of input.concerns) {
        if (typeof item !== 'string' || !SKIN_CONCERNS.includes(item.trim())) {
          invalid = true;
          continue;
        }
        const value = item.trim();
        if (!cleaned.includes(value)) cleaned.push(value);
      }
      if (invalid) errors.concerns = 'One or more concerns are not recognized';
      else if (cleaned.length > 20) errors.concerns = 'Too many concerns selected';
      else data.concerns = cleaned;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'sensitivity')) {
    provided += 1;
    const value = typeof input.sensitivity === 'string' ? input.sensitivity.trim() : '';
    if (!SENSITIVITY_VALUES.includes(value)) {
      errors.sensitivity = `Sensitivity must be one of: ${SENSITIVITY_VALUES.join(', ')}`;
    } else {
      data.sensitivity = value;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'fitzpatrickType')) {
    provided += 1;
    const value = typeof input.fitzpatrickType === 'string' ? input.fitzpatrickType.trim() : '';
    if (!FITZPATRICK_TYPES.includes(value)) {
      errors.fitzpatrickType = 'Fitzpatrick type must be empty or I–VI / Unsure';
    } else {
      data.fitzpatrickType = value;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'undertone')) {
    provided += 1;
    const value = typeof input.undertone === 'string' ? input.undertone.trim() : '';
    if (!UNDERTONES.includes(value)) {
      errors.undertone = `Undertone must be one of: ${UNDERTONES.join(', ')}`;
    } else {
      data.undertone = value;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'climate')) {
    provided += 1;
    const value = typeof input.climate === 'string' ? input.climate.trim() : '';
    if (!CLIMATE_VALUES.includes(value)) {
      errors.climate = `Climate must be one of: ${CLIMATE_VALUES.join(', ')}`;
    } else {
      data.climate = value;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'notes')) {
    provided += 1;
    if (typeof input.notes !== 'string') {
      errors.notes = 'Notes must be text';
    } else if (input.notes.trim().length > 500) {
      errors.notes = 'Notes must be 500 characters or fewer';
    } else {
      data.notes = input.notes.trim();
    }
  }

  // Reject payloads that only contain unknown keys to avoid silent no-op saves.
  const recognizedProvided = Object.keys(input).filter((k) => allowedKeys.includes(k)).length;
  if (recognizedProvided === 0) {
    errors._general = 'At least one skin profile field is required';
  } else if (provided === 0) {
    errors._general = 'No valid profile fields were provided';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}

/**
 * Mutates a SkinProfile document with validated updates, preserving a
 * pre-change snapshot in `history` and keeping per-field origin metadata.
 */
function applyProfileUpdate(doc, updateData = {}, options = {}) {
  const {
    origin = 'self_reported',
    concernOrigin = origin,
    assessmentId = null,
    changeSource = 'profile_update',
    confidenceByField = {},
    now = new Date(),
  } = options;

  const hadExistingData = hasProfileData(doc);
  if (hadExistingData) {
    const history = Array.isArray(doc.history) ? doc.history : [];
    history.push({
      snapshot: buildProfileSnapshot(doc),
      changedAt: now,
      changeSource,
      assessmentId: assessmentId || null,
    });
    doc.history = history.slice(-50);
  }

  const mkField = (value, confidence) => ({
    value,
    origin,
    confidence: clampConfidence(confidence),
    sourceAssessmentId: assessmentId || null,
    updatedAt: now,
  });

  if (updateData.skinType !== undefined) {
    doc.skinType = mkField(updateData.skinType, confidenceByField.skinType);
  }
  if (updateData.sensitivity !== undefined) {
    doc.sensitivity = mkField(updateData.sensitivity, confidenceByField.sensitivity);
  }
  if (updateData.fitzpatrickType !== undefined) {
    doc.fitzpatrickType = mkField(updateData.fitzpatrickType, confidenceByField.fitzpatrickType);
  }
  if (updateData.undertone !== undefined) {
    doc.undertone = mkField(updateData.undertone, confidenceByField.undertone);
  }
  if (updateData.climate !== undefined) {
    doc.climate = mkField(updateData.climate, confidenceByField.climate);
  }
  if (updateData.notes !== undefined) {
    doc.notes = updateData.notes;
  }

  if (Array.isArray(updateData.concerns)) {
    const existing = Array.isArray(doc.concerns) ? doc.concerns : [];
    const existingByValue = new Map(existing.map((c) => [c.value, c]));
    let next = [...existing];

    if (concernOrigin === 'self_reported') {
      // Explicit self-reported edits replace prior self-reported selections
      // while preserving AI/manual estimates the user has not overwritten.
      next = next.filter((c) => c.origin !== 'self_reported' && c.origin !== 'unknown');
    }

    for (const value of updateData.concerns) {
      const prior = existingByValue.get(value);
      const existingIndex = next.findIndex((c) => c.value === value);
      if (existingIndex >= 0) {
        const current = next[existingIndex];
        if (
          concernOrigin === 'self_reported' ||
          current.origin === 'ai_estimated' ||
          current.origin === 'manual_estimated' ||
          current.origin === 'unknown'
        ) {
          if (current.origin === 'self_reported' && concernOrigin !== 'self_reported') {
            continue;
          }
          next[existingIndex] = {
            value,
            origin: concernOrigin,
            confidence: clampConfidence(
              confidenceByField.concerns?.[value] ?? current.confidence
            ),
            sourceAssessmentId: assessmentId || current.sourceAssessmentId || null,
            updatedAt: now,
          };
          existingByValue.set(value, next[existingIndex]);
        }
      } else if (!prior) {
        const entry = {
          value,
          origin: concernOrigin,
          confidence: clampConfidence(confidenceByField.concerns?.[value]),
          sourceAssessmentId: assessmentId || null,
          updatedAt: now,
        };
        next.push(entry);
        existingByValue.set(value, entry);
      }
    }
    doc.concerns = next;
  }

  return doc;
}

function buildProfileUpdateFromAssessment(assessment) {
  const result = assessment?.result || {};
  const method = assessment?.method === 'manual' ? 'manual' : 'ai';
  const skinTypeOrigin = method === 'manual' ? 'manual_estimated' : 'ai_estimated';
  const concernOrigin = method === 'manual' ? 'self_reported' : 'ai_estimated';
  const updates = {};
  const confidenceByField = { concerns: {} };
  let hasSupported = false;

  const skinValue = result.skinType?.value;
  if (skinValue && skinValue !== 'Uncertain' && SKIN_TYPES.includes(skinValue)) {
    updates.skinType = skinValue;
    confidenceByField.skinType = result.skinType.confidence ?? null;
    hasSupported = true;
  }

  const supportedConcerns = (Array.isArray(result.concerns) ? result.concerns : []).filter(
    (c) => c && SKIN_CONCERNS.includes(c.value)
  );
  if (supportedConcerns.length > 0) {
    updates.concerns = supportedConcerns.map((c) => c.value);
    confidenceByField.concerns = Object.fromEntries(
      supportedConcerns.map((c) => [c.value, c.confidence ?? null])
    );
    hasSupported = true;
  }

  const sensitivityValue = result.sensitivity?.value;
  if (sensitivityValue && SENSITIVITY_VALUES.includes(sensitivityValue) && sensitivityValue !== 'Unknown') {
    updates.sensitivity = sensitivityValue;
    confidenceByField.sensitivity = result.sensitivity.confidence ?? null;
    hasSupported = true;
  } else if (supportedConcerns.some((c) => c.value === 'Sensitivity')) {
    updates.sensitivity = 'Yes';
    hasSupported = true;
  }

  return {
    updates,
    confidenceByField,
    hasSupportedData: hasSupported,
    origin: skinTypeOrigin,
    concernOrigin,
  };
}

module.exports = {
  ORIGIN_LABELS,
  clampConfidence,
  serializeProfile,
  hasProfileData,
  buildProfileSnapshot,
  validateProfileInput,
  applyProfileUpdate,
  buildProfileUpdateFromAssessment,
};
