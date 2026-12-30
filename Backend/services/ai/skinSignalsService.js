const hfService = require('../hfService');
const { getModelForRole } = require('./modelRegistry');

function emptySignals() {
  return {
    hydration: null,
    structure: null,
    sunDamage: null,
    elasticity: null,
    available: false,
  };
}

function parsePercent(value) {
  if (value === null || value === undefined || value === '') return null;
  const score = Number(value);
  if (!Number.isFinite(score) || score < 0 || score > 1) return null;
  return Math.round(score * 1000) / 10;
}

/**
 * Extracts only model-reported, whitelisted signal scores when a model returns
 * an explicit matching label and valid score in [0, 1]. Never fabricates or
 * accepts unlisted metrics (e.g. collagen or medical scores).
 */
async function analyzeSkinSignals(imageBuffer, mimeType) {
  const model = getModelForRole('skinSignals');
  if (!model) {
    const err = new Error('No validated skin signals model is configured');
    err.code = 'HF_MODEL_UNCONFIGURED';
    err.unavailable = true;
    throw err;
  }
  const results = await hfService.inferImage(model, imageBuffer, mimeType);
  const signals = emptySignals();

  if (results === null || results === undefined) return signals;
  if (!Array.isArray(results)) {
    const err = new Error('Skin signals model returned an invalid response shape');
    err.code = 'INVALID_MODEL_OUTPUT';
    throw err;
  }
  if (results.length === 0) return signals;

  for (const item of results) {
    if (!item || typeof item !== 'object') continue;
    const label = typeof item.label === 'string' ? item.label.toLowerCase() : '';
    if (!label) continue;
    const pct = parsePercent(item.score);
    if (pct === null) continue;

    let field = null;
    if (label.includes('hydrat')) field = 'hydration';
    else if (label.includes('struct') || label.includes('textur')) field = 'structure';
    else if (label.includes('sun') || label.includes('damage')) field = 'sunDamage';
    else if (label.includes('elastic')) field = 'elasticity';

    if (field && (signals[field] === null || pct > signals[field])) {
      signals[field] = pct;
      signals.available = true;
    }
  }

  return signals;
}

module.exports = { analyzeSkinSignals, emptySignals, parsePercent };
