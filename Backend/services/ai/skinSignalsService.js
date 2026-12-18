const { inferImage } = require('../hfService');

/**
 * Extracts real skin-health signal scores when returned by the model.
 * Never fabricates random scores when labels are missing or unmatched.
 */
async function analyzeSkinSignals(imageBuffer, mimeType) {
  const model = process.env.HF_SKIN_SIGNALS_MODEL || 'mufasabrownie/glowlytics-skin-models';
  const results = await inferImage(model, imageBuffer, mimeType);

  const signals = {
    hydration: null,
    structure: null,
    sunDamage: null,
    elasticity: null,
    available: false,
  };

  if (!Array.isArray(results) || results.length === 0) {
    return signals;
  }

  for (const item of results) {
    const label = String(item?.label || '').toLowerCase();
    const score = Number(item?.score);
    if (!Number.isFinite(score)) continue;
    const pct = Math.round(score * 1000) / 10;

    if (label.includes('hydrat')) {
      signals.hydration = pct;
      signals.available = true;
    } else if (label.includes('struct') || label.includes('textur')) {
      signals.structure = pct;
      signals.available = true;
    } else if (label.includes('sun') || label.includes('damage')) {
      signals.sunDamage = pct;
      signals.available = true;
    } else if (label.includes('elastic')) {
      signals.elasticity = pct;
      signals.available = true;
    }
  }

  return signals;
}

module.exports = { analyzeSkinSignals };
