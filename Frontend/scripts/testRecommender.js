import assert from 'node:assert/strict';
import { SKIN_TYPES, SKIN_CONCERNS } from '../src/data/products.js';
import everydayEssentials from '../src/data/everydayEssentials.js';
import { getRecommendations } from '../src/data/skincareRecommender.js';
import { getSkincareTips, tipsByProfile } from '../src/data/skincareTips.js';
import INGREDIENT_GUIDE, { getProductsByIngredient, checkIngredientInteractions } from '../src/data/ingredientIntelligence.js';

console.log('=== RECOMMENDER & INTELLIGENCE TEST SUITE ===');

// 1. Standard combined query
const acneOily = getRecommendations('Acne & Breakouts', 'Oily');
assert.ok(acneOily.length > 0, 'Oily + Acne should return recommendations');

// 2. Skin-type-only query should NOT return 0 (fixed V2 regression)
const oilyOnly = getRecommendations('', 'Oily', 'Any Product');
assert.ok(oilyOnly.length > 0, 'Skin-type-only query should return recommendations');

// 3. Explicit productType should hard-filter
const cleansersOnly = getRecommendations('Acne & Breakouts', 'Oily', 'Cleanser');
assert.ok(cleansersOnly.length > 0, 'Cleanser filter should return results');
assert.ok(
  cleansersOnly.every((r) => r.product.product_type === 'Cleanser'),
  'Explicit productType filter must only return matching category'
);

const completeRoutines = getRecommendations('Oiliness', 'Oily', 'Complete Routine', 6);
assert.ok(completeRoutines.length > 0, 'Complete Routine category should return matching routine formulations');
assert.ok(
  completeRoutines.every((r) => r.product.product_type === 'Complete Routine'),
  'Complete Routine category filter must exclude individual product formulations'
);

// 4. AI label alias normalization
const aiAlias = getRecommendations('AI screening detected visual features associated with Acne and Rosacea', 'oily');
assert.ok(aiAlias.length > 0, 'AI label alias should normalize and match products');

// 5. Not Sure + Not Sure returns empty
const notSure = getRecommendations('Not Sure', 'Not Sure');
assert.equal(notSure.length, 0, 'Not Sure + Not Sure should return empty array');

// 6. everydayEssentials schema guard
for (const item of everydayEssentials) {
  assert.ok(Array.isArray(item.skin_types) && item.skin_types.length > 0, `${item.product_id} missing skin_types`);
  assert.ok(Array.isArray(item.concerns) && item.concerns.length > 0, `${item.product_id} missing concerns`);
}

// 7. skincareTips 0 dead keys check
const validSkinTypes = SKIN_TYPES.filter((s) => s !== 'Not Sure');
const validConcerns = SKIN_CONCERNS.filter((c) => c !== 'Not Sure');
for (const key of Object.keys(tipsByProfile)) {
  const [st, sc] = key.split('|');
  assert.ok(validSkinTypes.includes(st), `Invalid skin type in tips key: ${key}`);
  assert.ok(validConcerns.includes(sc), `Invalid concern in tips key: ${key}`);
}
assert.ok(getSkincareTips('Dry', 'Dehydration').length >= 3);

// 8. Ingredient Intelligence checks
assert.equal(INGREDIENT_GUIDE.length, 5, 'Should include all 5 core ingredients');
for (const ing of INGREDIENT_GUIDE) {
  const matched = getProductsByIngredient(ing.name);
  assert.ok(matched.length > 0, `Ingredient ${ing.name} should match catalog products`);
}
const warnings = checkIngredientInteractions(['Salicylic Acid', 'Retinol']);
assert.ok(warnings.length >= 2, 'Should warn on Salicylic Acid + Retinol + SPF');

console.log('✅ All recommender, tips, and ingredient intelligence checks passed.');
