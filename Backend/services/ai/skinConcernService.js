const hfService = require('../hfService');
const { getModelForRole } = require('./modelRegistry');

const CANONICAL_RULES = [
  { canonical: 'Acne & Breakouts', matches: ['acne', 'rosacea', 'pimple'] },
  { canonical: 'Dark Spots', matches: ['pigment', 'melasma', 'dark', 'spot'] },
  { canonical: 'Dryness', matches: ['eczema', 'dermatitis', 'dry'] },
  { canonical: 'Redness', matches: ['red', 'erythema', 'urticaria', 'hive'] },
  { canonical: 'Sensitivity', matches: ['sensit', 'irritat'] },
  { canonical: 'Pores', matches: ['pore'] },
  { canonical: 'Signs of Aging', matches: ['aging', 'wrinkle', 'keratos'] },
  { canonical: 'Oiliness', matches: ['oil', 'sebum'] },
  { canonical: 'Dehydration', matches: ['dehydrat'] },
  { canonical: 'Dullness', matches: ['dull'] },
  { canonical: 'Uneven Texture', matches: ['texture', 'psoriasis', 'scar'] },
];

/**
 * Maps a visual model label to a cosmetic concern category.
 * Unknown labels return null (unclassified) and are never forced to Sensitivity.
 */
function mapConcernToCanonical(rawLabel) {
  const lower = String(rawLabel || '').trim().toLowerCase();
  if (!lower) return null;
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
