import test from 'node:test';
import assert from 'node:assert/strict';
import { tipsByProfile, getSkincareTips } from '../data/skincareTips.js';

test('skincare tip matrix covers all 60 supported skin-type and concern combinations', () => {
  const types = ['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal'];
  const concerns = ['Acne & Breakouts', 'Dryness', 'Dehydration', 'Oiliness', 'Redness', 'Dark Spots', 'Uneven Texture', 'Sensitivity', 'Signs of Aging', 'Dullness', 'Pores', 'Barrier Support'];
  assert.equal(types.flatMap((type) => concerns.map((concern) => `${type}|${concern}`)).filter((key) => tipsByProfile[key]).length, 60);
  assert.equal(getSkincareTips('Sensitive', 'Barrier Support').length >= 3, true);
});
