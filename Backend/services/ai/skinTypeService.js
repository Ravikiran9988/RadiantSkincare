const hfService = require('../hfService');
const { getModelForRole } = require('./modelRegistry');

const KNOWN_SKIN_TYPES = ['Oily', 'Dry', 'Normal', 'Combination', 'Sensitive'];

function mapSkinTypeLabel(rawLabel) {
  const lower = String(rawLabel || '').trim().toLowerCase();
  if (!lower) return 'Uncertain';
  if (lower.includes('oily')) return 'Oily';
  if (lower.includes('dry')) return 'Dry';
  if (lower.includes('comb')) return 'Combination';
  if (lower.includes('sens')) return 'Sensitive';
  if (lower.includes('norm')) return 'Normal';
  return 'Uncertain';
}

function parseScore(value) {
  if (value === null || value === undefined || value === '') return null;
  const score = Number(value);
  if (!Number.isFinite(score) || score < 0 || score > 1) return null;
  return Math.round(score * 1000) / 10;
}

function sanitizeLabel(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 80);
}

async function analyzeSkinType(imageBuffer, mimeType) {
  const model = getModelForRole('skinType');
  if (!model) {
    const err = new Error('No validated skin type model is configured');
    err.code = 'HF_MODEL_UNCONFIGURED';
    err.unavailable = true;
    throw err;
  }
  const results = await hfService.inferImage(model, imageBuffer, mimeType);

  if (results === null || results === undefined) {
    return { skinType: null, recognized: false, mappedSkinType: 'Uncertain', rawLabel: null, confidence: null, empty: true };
  }
  if (!Array.isArray(results)) {
    const err = new Error('Skin type model returned an invalid response shape');
    err.code = 'INVALID_MODEL_OUTPUT';
    throw err;
  }
  if (results.length === 0) {
    return { skinType: null, recognized: false, mappedSkinType: 'Uncertain', rawLabel: null, confidence: null, empty: true };
  }

  const candidates = results
    .filter((item) => item && typeof item === 'object' && typeof item.label === 'string' && item.label.trim())
    .map((item) => ({
      label: sanitizeLabel(item.label),
      score: parseScore(item.score),
    }));
  if (candidates.length === 0) {
    return { skinType: null, recognized: false, mappedSkinType: 'Uncertain', rawLabel: null, confidence: null, empty: true };
  }

  candidates.sort((a, b) => {
    if (a.score === null && b.score === null) return 0;
    if (a.score === null) return 1;
    if (b.score === null) return -1;
    return b.score - a.score;
  });
  const top = candidates[0];
  const mapped = mapSkinTypeLabel(top.label);
  const recognized = KNOWN_SKIN_TYPES.includes(mapped);

  return {
    skinType: recognized ? mapped : null,
    mappedSkinType: mapped,
    recognized,
    rawLabel: top.label,
    confidence: recognized ? top.score : null,
    empty: false,
  };
}

module.exports = { analyzeSkinType, mapSkinTypeLabel, parseScore, KNOWN_SKIN_TYPES };
