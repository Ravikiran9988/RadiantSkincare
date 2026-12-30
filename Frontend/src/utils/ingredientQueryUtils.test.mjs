import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildApiIngredientParams,
  buildIngredientFilterChips,
  buildIngredientSearchParams,
  formatEvidenceBadge,
  formatRelationshipLabel,
  parseIngredientSearchParams,
} from './ingredientQueryUtils.js';

test('ingredientQueryUtils parses and serializes URL filters cleanly', () => {
  const sp = new URLSearchParams('domain=haircare&q=amodimethicone&category=Hair%20oils&sort=name&page=2&tab=browse');
  const parsed = parseIngredientSearchParams(sp);
  assert.equal(parsed.domain, 'haircare');
  assert.equal(parsed.q, 'amodimethicone');
  assert.equal(parsed.category, 'Hair oils');
  assert.equal(parsed.sort, 'name');
  assert.equal(parsed.page, 2);

  const built = buildIngredientSearchParams(parsed);
  assert.equal(built.get('domain'), 'haircare');
  assert.equal(built.get('sort'), 'name');
  assert.equal(built.get('tab'), null);

  const apiParams = buildApiIngredientParams(parsed, 24);
  assert.equal(apiParams.limit, 24);
  assert.equal(apiParams.q, 'amodimethicone');

  const chips = buildIngredientFilterChips(parsed);
  assert.ok(chips.some((c) => c.key === 'domain'));
  assert.ok(chips.some((c) => c.key === 'category'));
});

test('ingredientQueryUtils formats evidence and relationship labels accurately', () => {
  assert.match(formatEvidenceBadge('established_cosmetic').text, /established/i);
  assert.match(formatEvidenceBadge('limited_or_uncertain').text, /limited/i);
  assert.match(formatRelationshipLabel('catalog_declared_ingredient').text, /Catalogue-declared/i);
  assert.match(formatRelationshipLabel('verified_complete_inci').text, /INCI/i);
});
