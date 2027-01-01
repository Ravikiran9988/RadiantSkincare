const test = require('node:test');
const assert = require('node:assert/strict');
const { getSkincareTips } = require('../services/skin/skincareTipsService');
const educationGuides = require('../services/careTools/educationGuides');

test('Care Tools education remains cosmetic, non-diagnostic, and actionable', () => {
  assert.equal(educationGuides.some((guide) => guide.id === 'barrier-reset'), true);
  assert.equal(educationGuides.some((guide) => guide.id.startsWith('concern-')), true);
  assert.equal(getSkincareTips('Dry', 'Dehydration').length, 4);
  assert.equal(educationGuides.every((guide) => guide.note && !/diagnos|treat/i.test(guide.title)), true);
});
