const concerns = {
  'Acne & Breakouts': 'Introduce one blemish-focused active at a time and avoid picking or abrasive scrubs.',
  Dryness: 'Use a gentle cleanser and apply a comfortable moisturiser while skin is slightly damp.',
  Dehydration: 'Layer a simple humectant on damp skin, then seal it with a moisturiser.',
  Oiliness: 'Choose lightweight layers and avoid over-cleansing or repeatedly stripping the skin.',
  Redness: 'Prefer fragrance-free, low-irritant formulations and keep water lukewarm.',
  'Dark Spots': 'Use sunscreen consistently and introduce tone-supporting actives gradually.',
  'Uneven Texture': 'Use gentle exfoliation sparingly and give the rest of the routine time to support comfort.',
  Sensitivity: 'Patch test new products and change only one product at a time.',
  'Signs of Aging': 'Prioritise daily sunscreen, moisturising, and gradual introduction of any active.',
  Dullness: 'Consistent hydration and sunscreen can support a brighter-looking complexion over time.',
  Pores: 'Pore appearance is influenced by genetics; gentle cleansing and balanced hydration are practical foundations.',
  'Barrier Support': 'Simplify the routine to cleanser, moisturiser, and sunscreen until skin feels comfortable.',
};
const typeNotes = {
  Oily: 'A lightweight, non-comedogenic texture may feel more comfortable on oily skin.',
  Dry: 'Cream or lotion textures may be more comfortable than highly foaming or astringent products.',
  Combination: 'Use lighter layers in oilier zones and adjust richer textures to drier areas as needed.',
  Sensitive: 'Fragrance-free, minimal-ingredient formulas and slow changes are useful starting points.',
  Normal: 'Keep the routine simple and introduce changes gradually so you can tell what is helping.',
};
function getSkincareTips(skinType = 'Normal', concern = '') {
  return [
    concerns[concern] || 'Keep the routine simple and introduce new products gradually.',
    typeNotes[skinType] || typeNotes.Normal,
    'Use broad-spectrum sunscreen in the morning and follow the finished product label.',
    'If a product causes persistent discomfort, stop using it and return to a simpler routine.',
  ];
}
module.exports = { getSkincareTips };
