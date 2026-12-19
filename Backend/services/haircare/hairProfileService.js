const {
  HAIR_TYPES,
  HAIR_SUBCATEGORIES,
  HAIR_SUBCATEGORIES_BY_TYPE,
  HAIR_POROSITIES,
  SCALP_TYPES,
  HAIR_CONCERNS,
  HAIR_LENGTHS,
  HAIR_DENSITIES,
  STRAND_THICKNESSES,
  CHEMICAL_HISTORIES,
  HEAT_STYLING_FREQUENCIES,
  WASH_FREQUENCY_PREFERENCES,
  FRAGRANCE_PREFERENCES,
  HAIR_GOALS,
} = require('../../models/HairProfile');

function normalizeOriginMeta(field) {
  const obj = field && typeof field === 'object' ? field : {};
  return {
    origin: obj.origin || 'unknown',
    sourceAssessmentId: obj.sourceAssessmentId ? String(obj.sourceAssessmentId) : null,
    updatedAt: obj.updatedAt || null,
  };
}

function serializeHairProfile(doc) {
  if (!doc) return null;
  const raw = typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
  return {
    id: String(raw._id || raw.id || ''),
    hairType: {
      value: raw.hairType?.value || 'Unknown',
      subcategory: raw.hairType?.subcategory || '',
      ...normalizeOriginMeta(raw.hairType),
    },
    porosity: {
      value: raw.porosity?.value || 'Unknown',
      ...normalizeOriginMeta(raw.porosity),
    },
    scalpType: {
      value: raw.scalpType?.value || 'Unknown',
      ...normalizeOriginMeta(raw.scalpType),
    },
    concerns: (Array.isArray(raw.concerns) ? raw.concerns : []).map((c) => ({
      value: c.value,
      ...normalizeOriginMeta(c),
    })),
    preferences: {
      length: raw.preferences?.length || '',
      density: raw.preferences?.density || '',
      strandThickness: raw.preferences?.strandThickness || '',
      chemicalHistory: Array.isArray(raw.preferences?.chemicalHistory) ? [...raw.preferences.chemicalHistory] : [],
      heatStylingFrequency: raw.preferences?.heatStylingFrequency || '',
      washFrequencyPreference: raw.preferences?.washFrequencyPreference || '',
      fragrancePreference: raw.preferences?.fragrancePreference || 'no_preference',
      productPreferences: Array.isArray(raw.preferences?.productPreferences) ? [...raw.preferences.productPreferences] : [],
      knownSensitivities: Array.isArray(raw.preferences?.knownSensitivities) ? [...raw.preferences.knownSensitivities] : [],
      goals: Array.isArray(raw.preferences?.goals) ? [...raw.preferences.goals] : [],
    },
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    assessmentHistory: (Array.isArray(raw.assessmentHistory) ? raw.assessmentHistory : []).slice(0, 20),
    history: (Array.isArray(raw.history) ? raw.history : []).slice(-20),
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,
  };
}

function hasHairProfileData(doc) {
  if (!doc) return false;
  const raw = typeof doc.toObject === 'function' ? doc.toObject({ depopulate: true }) : doc;
  if (raw.hairType?.origin && raw.hairType.origin !== 'unknown') return true;
  if (raw.porosity?.origin && raw.porosity.origin !== 'unknown') return true;
  if (raw.scalpType?.origin && raw.scalpType.origin !== 'unknown') return true;
  if (Array.isArray(raw.concerns) && raw.concerns.length > 0) return true;
  if (raw.notes && String(raw.notes).trim()) return true;
  return false;
}

function buildHairSnapshot(doc) {
  const s = serializeHairProfile(doc);
  if (!s) return null;
  return {
    hairType: s.hairType,
    porosity: s.porosity,
    scalpType: s.scalpType,
    concerns: s.concerns,
    preferences: s.preferences,
    notes: s.notes,
  };
}

function sanitizeStringArray(raw, maxItems = 25, maxLen = 80) {
  const arr = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(',').map((s) => s.trim()).filter(Boolean)
      : null;
  if (arr === null) return null;
  const out = [];
  for (const item of arr) {
    if (typeof item !== 'string') return null;
    const clean = item.trim().slice(0, maxLen);
    if (clean && !out.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      out.push(clean);
    }
    if (out.length >= maxItems) break;
  }
  return out;
}

function validateHairPreferences(rawPrefs) {
  const input = rawPrefs && typeof rawPrefs === 'object' && !Array.isArray(rawPrefs) ? rawPrefs : {};
  const errors = {};
  const data = {};

  if (Object.prototype.hasOwnProperty.call(input, 'length')) {
    if (typeof input.length !== 'string' || !HAIR_LENGTHS.includes(input.length.trim())) {
      errors.length = `length must be empty or one of: ${HAIR_LENGTHS.filter(Boolean).join(', ')}`;
    } else data.length = input.length.trim();
  }

  if (Object.prototype.hasOwnProperty.call(input, 'density')) {
    if (typeof input.density !== 'string' || !HAIR_DENSITIES.includes(input.density.trim())) {
      errors.density = `density must be empty or one of: ${HAIR_DENSITIES.filter(Boolean).join(', ')}`;
    } else data.density = input.density.trim();
  }

  if (Object.prototype.hasOwnProperty.call(input, 'strandThickness')) {
    if (typeof input.strandThickness !== 'string' || !STRAND_THICKNESSES.includes(input.strandThickness.trim())) {
      errors.strandThickness = `strandThickness must be empty or one of: ${STRAND_THICKNESSES.filter(Boolean).join(', ')}`;
    } else data.strandThickness = input.strandThickness.trim();
  }

  if (Object.prototype.hasOwnProperty.call(input, 'chemicalHistory')) {
    if (!Array.isArray(input.chemicalHistory)) {
      errors.chemicalHistory = 'chemicalHistory must be an array';
    } else {
      const invalid = input.chemicalHistory.some((item) => typeof item !== 'string' || !CHEMICAL_HISTORIES.includes(item.trim()));
      if (invalid) errors.chemicalHistory = `Invalid chemicalHistory value. Allowed: ${CHEMICAL_HISTORIES.join(', ')}`;
      else data.chemicalHistory = [...new Set(input.chemicalHistory.map((s) => s.trim()))];
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'heatStylingFrequency')) {
    if (typeof input.heatStylingFrequency !== 'string' || !HEAT_STYLING_FREQUENCIES.includes(input.heatStylingFrequency.trim())) {
      errors.heatStylingFrequency = `heatStylingFrequency must be empty or one of: ${HEAT_STYLING_FREQUENCIES.filter(Boolean).join(', ')}`;
    } else data.heatStylingFrequency = input.heatStylingFrequency.trim();
  }

  if (Object.prototype.hasOwnProperty.call(input, 'washFrequencyPreference')) {
    if (typeof input.washFrequencyPreference !== 'string' || !WASH_FREQUENCY_PREFERENCES.includes(input.washFrequencyPreference.trim())) {
      errors.washFrequencyPreference = `washFrequencyPreference must be empty or one of: ${WASH_FREQUENCY_PREFERENCES.filter(Boolean).join(', ')}`;
    } else data.washFrequencyPreference = input.washFrequencyPreference.trim();
  }

  if (Object.prototype.hasOwnProperty.call(input, 'fragrancePreference')) {
    if (typeof input.fragrancePreference !== 'string' || !FRAGRANCE_PREFERENCES.includes(input.fragrancePreference.trim())) {
      errors.fragrancePreference = `fragrancePreference must be one of: ${FRAGRANCE_PREFERENCES.join(', ')}`;
    } else data.fragrancePreference = input.fragrancePreference.trim();
  }

  if (Object.prototype.hasOwnProperty.call(input, 'productPreferences')) {
    const cleaned = sanitizeStringArray(input.productPreferences, 20, 80);
    if (cleaned === null) errors.productPreferences = 'productPreferences must be an array of strings or comma-separated text';
    else data.productPreferences = cleaned;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'knownSensitivities')) {
    const cleaned = sanitizeStringArray(input.knownSensitivities, 30, 80);
    if (cleaned === null) errors.knownSensitivities = 'knownSensitivities must be an array of strings or comma-separated text';
    else data.knownSensitivities = cleaned;
  }

  if (Object.prototype.hasOwnProperty.call(input, 'goals')) {
    if (!Array.isArray(input.goals)) {
      errors.goals = 'goals must be an array';
    } else {
      const invalid = input.goals.some((item) => typeof item !== 'string' || !HAIR_GOALS.includes(item.trim()));
      if (invalid) errors.goals = `Invalid goal. Allowed: ${HAIR_GOALS.join(', ')}`;
      else data.goals = [...new Set(input.goals.map((s) => s.trim()))];
    }
  }

  return { valid: Object.keys(errors).length === 0, errors, data };
}

function validateHairProfileInput(body, { existingHairType = null } = {}) {
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const errors = {};
  const data = {};
  const allowedKeys = [
    'hairType',
    'subcategory',
    'porosity',
    'scalpType',
    'concerns',
    'preferences',
    'notes',
  ];

  const recognized = Object.keys(input).filter((k) => allowedKeys.includes(k));
  if (recognized.length === 0) {
    return {
      valid: false,
      errors: { _general: 'Provide at least one hair profile field to save' },
      data: {},
    };
  }

  let effectiveType = existingHairType || null;

  if (Object.prototype.hasOwnProperty.call(input, 'hairType')) {
    const value = typeof input.hairType === 'string' ? input.hairType.trim() : '';
    if (!HAIR_TYPES.includes(value)) {
      errors.hairType = `hairType must be one of: ${HAIR_TYPES.join(', ')}`;
    } else {
      data.hairType = value;
      effectiveType = value;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'subcategory')) {
    const sub = typeof input.subcategory === 'string' ? input.subcategory.trim().toUpperCase() : '';
    if (!HAIR_SUBCATEGORIES.includes(sub)) {
      errors.subcategory = `subcategory must be empty or one of: ${HAIR_SUBCATEGORIES.filter(Boolean).join(', ')}`;
    } else if (sub && effectiveType && effectiveType !== 'Unknown') {
      if (!HAIR_SUBCATEGORIES_BY_TYPE[effectiveType].includes(sub)) {
        errors.subcategory = `Subcategory ${sub} does not match hair type ${effectiveType}`;
      } else {
        data.subcategory = sub;
      }
    } else if (sub && effectiveType === 'Unknown') {
      errors.subcategory = 'Select a broad hair type (Straight, Wavy, Curly, or Coily) before choosing a subcategory';
    } else {
      data.subcategory = sub;
    }
  } else if (data.hairType === 'Unknown') {
    data.subcategory = '';
  }

  if (Object.prototype.hasOwnProperty.call(input, 'porosity')) {
    const value = typeof input.porosity === 'string' ? input.porosity.trim() : '';
    if (!HAIR_POROSITIES.includes(value)) {
      errors.porosity = `porosity must be one of: ${HAIR_POROSITIES.join(', ')}`;
    } else {
      data.porosity = value;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'scalpType')) {
    const value = typeof input.scalpType === 'string' ? input.scalpType.trim() : '';
    if (!SCALP_TYPES.includes(value)) {
      errors.scalpType = `scalpType must be one of: ${SCALP_TYPES.join(', ')}`;
    } else {
      data.scalpType = value;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'concerns')) {
    if (!Array.isArray(input.concerns)) {
      errors.concerns = 'concerns must be an array';
    } else {
      const cleaned = [];
      for (const item of input.concerns) {
        if (typeof item !== 'string' || !HAIR_CONCERNS.includes(item.trim())) {
          errors.concerns = `Unrecognized hair concern. Allowed: ${HAIR_CONCERNS.join(', ')}`;
          break;
        }
        const val = item.trim();
        if (!cleaned.includes(val)) cleaned.push(val);
      }
      if (!errors.concerns) data.concerns = cleaned;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'preferences')) {
    const prefCheck = validateHairPreferences(input.preferences);
    if (!prefCheck.valid) {
      errors.preferences = prefCheck.errors;
    } else {
      data.preferences = prefCheck.data;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, 'notes')) {
    if (typeof input.notes !== 'string') errors.notes = 'notes must be text';
    else if (input.notes.trim().length > 500) errors.notes = 'notes must be 500 characters or fewer';
    else data.notes = input.notes.trim();
  }

  return { valid: Object.keys(errors).length === 0, errors, data };
}

function applyHairProfileUpdate(doc, updateData = {}, options = {}) {
  const {
    origin = 'self_reported',
    concernOrigin = origin,
    assessmentId = null,
    changeSource = 'profile_update',
    now = new Date(),
  } = options;

  if (hasHairProfileData(doc)) {
    const history = Array.isArray(doc.history) ? doc.history : [];
    history.push({
      snapshot: buildHairSnapshot(doc),
      changedAt: now,
      changeSource,
      assessmentId: assessmentId || null,
    });
    doc.history = history.slice(-50);
  }

  const mkOrigin = () => ({
    origin,
    sourceAssessmentId: assessmentId || null,
    updatedAt: now,
  });

  if (updateData.hairType !== undefined) {
    const keepSub =
      updateData.subcategory !== undefined
        ? updateData.subcategory
        : updateData.hairType !== 'Unknown' &&
            HAIR_SUBCATEGORIES_BY_TYPE[updateData.hairType]?.includes(doc.hairType?.subcategory)
          ? doc.hairType.subcategory
          : '';
    doc.hairType = {
      value: updateData.hairType,
      subcategory: keepSub,
      ...mkOrigin(),
    };
  } else if (updateData.subcategory !== undefined) {
    doc.hairType = {
      value: doc.hairType?.value || 'Unknown',
      subcategory: updateData.subcategory,
      origin: doc.hairType?.origin || origin,
      sourceAssessmentId: doc.hairType?.sourceAssessmentId || assessmentId || null,
      updatedAt: now,
    };
  }

  if (updateData.porosity !== undefined) {
    doc.porosity = { value: updateData.porosity, ...mkOrigin() };
  }

  if (updateData.scalpType !== undefined) {
    doc.scalpType = { value: updateData.scalpType, ...mkOrigin() };
  }

  if (Array.isArray(updateData.concerns)) {
    doc.concerns = updateData.concerns.map((value) => ({
      value,
      origin: concernOrigin,
      sourceAssessmentId: assessmentId || null,
      updatedAt: now,
    }));
  }

  if (updateData.preferences && typeof updateData.preferences === 'object') {
    const existingPrefs =
      doc.preferences && typeof doc.preferences.toObject === 'function'
        ? doc.preferences.toObject()
        : doc.preferences || {};
    doc.preferences = { ...existingPrefs, ...updateData.preferences };
  }

  if (updateData.notes !== undefined) {
    doc.notes = updateData.notes;
  }

  return doc;
}

module.exports = {
  serializeHairProfile,
  hasHairProfileData,
  buildHairSnapshot,
  validateHairPreferences,
  validateHairProfileInput,
  applyHairProfileUpdate,
};
