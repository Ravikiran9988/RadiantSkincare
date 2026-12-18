const { inferImage } = require('../hfService');

function mapSkinTypeLabel(rawLabel) {
  const lower = String(rawLabel || '').toLowerCase();
  if (lower.includes('oily')) return 'Oily';
  if (lower.includes('dry')) return 'Dry';
  if (lower.includes('comb')) return 'Combination';
  if (lower.includes('sens')) return 'Sensitive';
  if (lower.includes('norm')) return 'Normal';
  return rawLabel || 'Normal';
}

async function analyzeSkinType(imageBuffer, mimeType) {
  const model = process.env.HF_SKIN_TYPE_MODEL || 'Raveem/SkinSight';
  const results = await inferImage(model, imageBuffer, mimeType);

  if (!Array.isArray(results) || results.length === 0) {
    return { skinType: null, confidence: null };
  }

  const sorted = [...results].sort((a, b) => (Number(b?.score) || 0) - (Number(a?.score) || 0));
  const top = sorted[0];
  const score = Number(top?.score);

  return {
    skinType: mapSkinTypeLabel(top?.label),
    confidence: Number.isFinite(score) ? Math.round(score * 1000) / 10 : null,
  };
}

module.exports = { analyzeSkinType, mapSkinTypeLabel };
