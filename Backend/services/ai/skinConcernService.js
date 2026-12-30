const hfService = require('../hfService');
const { getModelForRole } = require('./modelRegistry');

// Strict cosmetic cues only; medical/disease classifications are rejected and never remapped.
const BLOCKED_DISEASE_TERMS = [
  'cancer',
  'carcinoma',
  'melanoma',
  'eczema',
  'psoriasis',
  'dermatitis',
  'rosacea',
  'keratos',
  'urticaria',
  'fungal',
  'infection',
  'disease',
  'lesion',
  'tumor',
  'wart',
  'herpes',
  'ringworm',
];

const CANONICAL_RULES = [
  { canonical: 'Acne & Breakouts', matches: ['acne', 'pimple', 'blemish', 'whitehead', 'blackhead'] },
  { canonical: 'Dark Spots', matches: ['pigment', 'hyperpigment', 'dark spot', 'spot'] },
  { canonical: 'Dryness', matches: ['dryness', 'dry skin', 'dry', 'flak'] },
  { canonical: 'Redness', matches: ['redness', 'flush', 'red'] },
  { canonical: 'Sensitivity', matches: ['sensit', 'irritat'] },
  { canonical: 'Pores', matches: ['pore'] },
  { canonical: 'Signs of Aging', matches: ['aging', 'wrinkle', 'fine line'] },
  { canonical: 'Oiliness', matches: ['oil', 'sebum', 'shine'] },
  { canonical: 'Dehydration', matches: ['dehydrat'] },
  { canonical: 'Dullness', matches: ['dull'] },
  { canonical: 'Uneven Texture', matches: ['texture', 'rough', 'uneven'] },
];

/**
 * Maps a cosmetic visual model label to a supported cosmetic concern category.
 * Medical/disease labels and unknown labels return null (unclassified) and are never forced into cosmetic categories.
 */
function mapConcernToCanonical(rawLabel) {
  const lower = String(rawLabel || '').trim().toLowerCase();
  if (!lower) return null;
  if (BLOCKED_DISEASE_TERMS.some((term) => lower.includes(term))) {
    return null;
  }
  for (const rule of CANONICAL_RULES) {
    if (rule.matches.some((needle) => lower.includes(needle))) {
      return rule.canonical;
    }
  }
  return null;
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

async function analyzeSkinConcerns(imageBuffer, mimeType) {
  const model = getModelForRole('skinConcern');
  if (!model) {
    const err = new Error('No validated cosmetic concern model is configured');
    err.code = 'HF_MODEL_UNCONFIGURED';
    err.unavailable = true;
    throw err;
  }
  const results = await hfService.inferImage(model, imageBuffer, mimeType);

  if (results === null || results === undefined) return [];
  if (!Array.isArray(results)) {
    const err = new Error('Skin concern model returned an invalid response shape');
    err.code = 'INVALID_MODEL_OUTPUT';
    throw err;
  }
  if (results.length === 0) return [];

  const mapped = [];
  for (const item of results) {
    if (!item || typeof item !== 'object') continue;
    const label = sanitizeLabel(item.label);
    if (!label) continue;
    const score = parseScore(item.score);
    if (score !== null && score <= 10) continue; // score > 0.1 (10%) threshold
    const canonical = mapConcernToCanonical(label);
    mapped.push({
      rawLabel: label,
      canonicalConcern: canonical,
      classification: canonical ? 'supported' : 'unclassified',
      label: canonical
        ? `Visual features consistent with ${canonical} (non-diagnostic screening observation).`
        : 'An unclassified visual pattern was returned by the model.',
      confidence: score,
      scoreValue: score,
    });
  }

  mapped.sort((a, b) => {
    if (a.scoreValue === null && b.scoreValue === null) return 0;
    if (a.scoreValue === null) return 1;
    if (b.scoreValue === null) return -1;
    return b.scoreValue - a.scoreValue;
  });

  return mapped.slice(0, 5).map(({ scoreValue, ...entry }) => entry);
}

module.exports = { analyzeSkinConcerns, mapConcernToCanonical, parseScore };
