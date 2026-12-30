import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PRODUCT_FILTERS,
  buildActiveFilterChips,
  buildApiProductParams,
  buildProductSearchParams,
  parseProductSearchParams,
} from './productQueryUtils.js';

test('productQueryUtils round-trips URL params cleanly and guards invalid values', () => {
  const input = new URLSearchParams(
    'domain=haircare&q=curl&texture=Gel&hairType=Curly&porosity=High&scalpType=Dry&ff=true&sort=category&page=2'
  );
  const parsed = parseProductSearchParams(input);
  assert.equal(parsed.domain, 'haircare');
  assert.equal(parsed.texture, 'Gel');
  assert.equal(parsed.hairType, 'Curly');
  assert.equal(parsed.fragranceFreeOnly, true);
  assert.equal(parsed.sort, 'category');
  assert.equal(parsed.page, 2);

  const rebuilt = buildProductSearchParams(parsed);
  assert.equal(rebuilt.get('domain'), 'haircare');
  assert.equal(rebuilt.get('texture'), 'Gel');
  assert.equal(rebuilt.get('ff'), 'true');
  assert.equal(rebuilt.get('page'), '2');

  const invalid = parseProductSearchParams(new URLSearchParams('domain=store&sort=rating&page=-4'));
  assert.equal(invalid.domain, 'all');
  assert.equal(invalid.sort, 'relevance');
  assert.equal(invalid.page, 1);
});

test('productQueryUtils builds active filter chips and omits skin filters when domain is haircare', () => {
  const hairFilters = {
    ...DEFAULT_PRODUCT_FILTERS,
    domain: 'haircare',
    skinType: 'Oily',
    hairType: 'Wavy',
    beginnerOnly: true,
  };
  const apiParams = buildApiProductParams(hairFilters, 24);
  assert.equal(apiParams.domain, 'haircare');
  assert.equal(apiParams.hairType, 'Wavy');
  assert.equal(apiParams.skinType, undefined);
  assert.equal(apiParams.beginnerOnly, 'true');

  const chips = buildActiveFilterChips(hairFilters);
  assert.ok(chips.some((c) => c.key === 'domain'));
  assert.ok(chips.some((c) => c.key === 'hairType'));
  assert.ok(chips.some((c) => c.key === 'beginnerOnly'));
});

test('productQueryUtils supports essentials collection domain', () => {
  const parsed = parseProductSearchParams(new URLSearchParams('domain=essentials&texture=Balm'));
  assert.equal(parsed.domain, 'essentials');
  const api = buildApiProductParams(parsed);
  assert.equal(api.domain, 'essentials');
  assert.equal(api.texture, 'Balm');
});
