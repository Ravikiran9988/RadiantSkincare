const { inferImage } = require('../hfService');

function mapConcernToCanonical(rawLabel) {
  const lower = String(rawLabel || '').toLowerCase();
  if (lower.includes('acne') || lower.includes('rosacea') || lower.includes('pimple')) return 'Acne & Breakouts';
  if (lower.includes('pigment') || lower.includes('melasma') || lower.includes('dark') || lower.includes('spot')) return 'Dark Spots';
  if (lower.includes('eczema') || lower.includes('dermatitis') || lower.includes('dry')) return 'Dryness';
  if (lower.includes('red') || lower.includes('erythema') || lower.includes('urticaria') || lower.includes('hive')) return 'Redness';
  if (lower.includes('sensit') || lower.includes('irritat')) return 'Sensitivity';
  if (lower.includes('pore')) return 'Pores';
  if (lower.includes('aging') || lower.includes('wrinkle') || lower.includes('keratos')) return 'Signs of Aging';
  if (lower.includes('oil') || lower.includes('sebum')) return 'Oiliness';
  if (lower.includes('dehydrat')) return 'Dehydration';
  if (lower.includes('dull')) return 'Dullness';
  if (lower.includes('texture') || lower.includes('psoriasis') || lower.includes('scar')) return 'Uneven Texture';
  return 'Sensitivity';
}

async function analyzeSkinConcerns(imageBuffer, mimeType) {
  const model = process.env.HF_SKIN_CONCERN_MODEL || 'LaurianeMD/vit-skin-disease';
  const results = await inferImage(model, imageBuffer, mimeType);

  if (!Array.isArray(results) || results.length === 0) {
    return [];
  }

  const sorted = [...results]
    .filter((r) => (Number(r?.score) || 0) > 0.1)
    .sort((a, b) => (Number(b?.score) || 0) - (Number(a?.score) || 0))
    .slice(0, 3);

  return sorted.map((r) => {
    const score = Number(r.score);
    return {
      rawLabel: r.label,
      canonicalConcern: mapConcernToCanonical(r.label),
      label: `AI screening detected visual features associated with ${r.label}`,
      confidence: Number.isFinite(score) ? Math.round(score * 1000) / 10 : null,
    };
  });
}

module.exports = { analyzeSkinConcerns, mapConcernToCanonical };
