/**
 * Validates products.js, everydayEssentials.js, and haircareCatalog.json catalog quality.
 */
import { readFileSync } from 'node:fs';
import products, { SKIN_TYPES, SKIN_CONCERNS, PRODUCT_TYPES } from '../src/data/products.js';
import everydayEssentials from '../src/data/everydayEssentials.js';

const HAIRCARE_TYPES = ['Straight', 'Wavy', 'Curly', 'Coily'];
const HAIRCARE_POROSITIES = ['Low', 'Medium', 'High'];
const HAIRCARE_SCALP_TYPES = ['Oily', 'Dry', 'Balanced', 'Combination', 'Sensitive'];
const HAIRCARE_CONCERNS = [
  'Dryness',
  'Frizz',
  'Lack of shine',
  'Tangling',
  'Rough texture',
  'Breakage appearance',
  'Split ends',
  'Oily scalp appearance',
  'Dry-feeling scalp',
  'Hair manageability',
  'Curl definition',
  'Lack of volume',
  'Difficulty maintaining moisture',
  'Product buildup',
];
const HAIRCARE_PRODUCT_TYPES = [
  'Shampoo',
  'Conditioner',
  'Leave-in conditioner',
  'Hair mask',
  'Hair oil',
  'Hair serum',
  'Styling products',
  'Curl-care products',
  'Cosmetic scalp-care products',
];

const haircareProducts = JSON.parse(
  readFileSync(new URL('../src/data/haircareCatalog.json', import.meta.url), 'utf8')
);

const VALID_SKIN_TYPES = SKIN_TYPES.filter((s) => s !== 'Not Sure');
const VALID_CONCERNS = SKIN_CONCERNS.filter((c) => c !== 'Not Sure');
const VALID_PRODUCT_TYPES = PRODUCT_TYPES.filter(
  (t) => !['Any Product', 'Complete Routine'].includes(t)
);
VALID_PRODUCT_TYPES.push('Complete Routine');

const REQUIRED_FIELDS = [
  'product_id',
  'product_name',
  'product_type',
  'skin_types',
  'concerns',
  'key_ingredients',
  'description',
  'why_recommended',
  'how_to_use',
  'routine',
  'tips',
  'safety_notes',
];

const BRAND_PATTERNS = [
  /\b(cerave|cetaphil|la roche|neutrogena|the ordinary|paula's choice|skinceuticals|drunk elephant|olay|nivea|eucerin|avene|bioderma|cosrx|innisfree|olaplex|pantene|head & shoulders|moroccanoil|kerastase|sheamoisture|garnier|l'oreal)\b/i,
  /https?:\/\//i,
  /\$\d+/,
  /amazon\.com/i,
];

const PROHIBITED_MEDICAL_CLAIM_PATTERNS = [
  /\b(cures?\s+(acne|eczema|psoriasis|dermatitis|rosacea))\b/i,
  /\b(regrows?\s+hair|stimulates?\s+new\s+hair\s+growth|treats?\s+alopecia)\b/i,
  /\b(permanently\s+removes?\s+pigmentation|diagnoses?\s+skin\s+cancer)\b/i,
];

let issues = [];

const ids = new Set();
const names = new Set();

function checkTextSafety(label, textBlob) {
  BRAND_PATTERNS.forEach((pat) => {
    if (pat.test(textBlob)) issues.push(`${label}: possible brand/url/price: ${pat}`);
  });
  PROHIBITED_MEDICAL_CLAIM_PATTERNS.forEach((pat) => {
    if (pat.test(textBlob)) issues.push(`${label}: prohibited medical/regrowth claim: ${pat}`);
  });
}

function validateSkinStyleCollection(list, prefixLabel) {
  list.forEach((p, i) => {
    const label = `${p.product_id || `${prefixLabel}-${i}`}`;

    REQUIRED_FIELDS.forEach((field) => {
      if (p[field] === undefined || p[field] === null || p[field] === '') {
        issues.push(`${label}: missing field "${field}"`);
      }
      if (Array.isArray(p[field]) && p[field].length === 0) {
        issues.push(`${label}: empty array "${field}"`);
      }
    });

    if (ids.has(p.product_id)) issues.push(`Duplicate product_id: ${p.product_id}`);
    ids.add(p.product_id);

    if (names.has(p.product_name)) issues.push(`Duplicate product_name: ${p.product_name}`);
    names.add(p.product_name);

    p.skin_types?.forEach((st) => {
      if (!VALID_SKIN_TYPES.includes(st)) {
        issues.push(`${label}: unsupported skin_type "${st}"`);
      }
    });

    p.concerns?.forEach((c) => {
      if (!VALID_CONCERNS.includes(c)) {
        issues.push(`${label}: unsupported concern "${c}"`);
      }
    });

    if (!PRODUCT_TYPES.includes(p.product_type) && p.product_type !== 'Complete Routine') {
      if (!VALID_PRODUCT_TYPES.includes(p.product_type)) {
        issues.push(`${label}: unsupported product_type "${p.product_type}"`);
      }
    }

    checkTextSafety(label, JSON.stringify(p));
  });
}

validateSkinStyleCollection(products, 'skincare');
validateSkinStyleCollection(everydayEssentials, 'essentials');

// Haircare formulation catalog validation
const HAIR_REQUIRED_FIELDS = [
  'product_id',
  'product_name',
  'product_type',
  'hair_types',
  'porosities',
  'scalp_types',
  'concerns',
  'key_ingredients',
  'description',
  'why_recommended',
  'how_to_use',
  'routine',
  'tips',
  'safety_notes',
];

haircareProducts.forEach((p, i) => {
  const label = `${p.product_id || `hair-${i}`}`;

  HAIR_REQUIRED_FIELDS.forEach((field) => {
    if (p[field] === undefined || p[field] === null || p[field] === '') {
      issues.push(`${label}: missing field "${field}"`);
    }
    if (Array.isArray(p[field]) && p[field].length === 0) {
      issues.push(`${label}: empty array "${field}"`);
    }
  });

  if (ids.has(p.product_id)) issues.push(`Duplicate product_id: ${p.product_id}`);
  ids.add(p.product_id);

  if (names.has(p.product_name)) issues.push(`Duplicate product_name: ${p.product_name}`);
  names.add(p.product_name);

  p.hair_types?.forEach((ht) => {
    if (!HAIRCARE_TYPES.includes(ht)) {
      issues.push(`${label}: unsupported hair_type "${ht}"`);
    }
  });

  p.porosities?.forEach((por) => {
    if (!HAIRCARE_POROSITIES.includes(por)) {
      issues.push(`${label}: unsupported porosity "${por}"`);
    }
  });

  p.scalp_types?.forEach((st) => {
    if (!HAIRCARE_SCALP_TYPES.includes(st)) {
      issues.push(`${label}: unsupported scalp_type "${st}"`);
    }
  });

  p.concerns?.forEach((c) => {
    if (!HAIRCARE_CONCERNS.includes(c)) {
      issues.push(`${label}: unsupported hair concern "${c}"`);
    }
  });

  if (!HAIRCARE_PRODUCT_TYPES.includes(p.product_type)) {
    issues.push(`${label}: unsupported haircare product_type "${p.product_type}"`);
  }

  checkTextSafety(label, JSON.stringify(p));
});

const combinedTotal = products.length + everydayEssentials.length + haircareProducts.length;
if (products.length < 200) issues.push(`Expected >= 200 skincare entries, found ${products.length}`);
if (haircareProducts.length < 80) issues.push(`Expected >= 80 haircare entries, found ${haircareProducts.length}`);
if (everydayEssentials.length < 20) issues.push(`Expected >= 20 everyday essentials, found ${everydayEssentials.length}`);
if (combinedTotal < 300) issues.push(`Expected >= 300 combined catalog entries, found ${combinedTotal}`);

// Category distribution
const byType = {};
products.forEach((p) => {
  byType[p.product_type] = (byType[p.product_type] || 0) + 1;
});
const essByType = {};
everydayEssentials.forEach((p) => {
  essByType[p.product_type] = (essByType[p.product_type] || 0) + 1;
});
const hairByType = {};
haircareProducts.forEach((p) => {
  hairByType[p.product_type] = (hairByType[p.product_type] || 0) + 1;
});

console.log('=== PRODUCT CATALOG VALIDATION ===');
console.log(`Total skincare products: ${products.length}`);
console.log(`Total everyday essentials: ${everydayEssentials.length}`);
console.log(`Total haircare products: ${haircareProducts.length}`);
console.log(`Combined catalog references: ${combinedTotal}`);
console.log('\nSkincare category distribution:');
Object.entries(byType)
  .sort((a, b) => b[1] - a[1])
  .forEach(([type, count]) => console.log(`  ${type}: ${count}`));
console.log('\nEveryday essentials distribution:');
Object.entries(essByType)
  .sort((a, b) => b[1] - a[1])
  .forEach(([type, count]) => console.log(`  ${type}: ${count}`));
console.log('\nHaircare category distribution:');
Object.entries(hairByType)
  .sort((a, b) => b[1] - a[1])
  .forEach(([type, count]) => console.log(`  ${type}: ${count}`));

if (issues.length === 0) {
  console.log('\n✓ All validation checks passed.');
  process.exit(0);
} else {
  console.log(`\n✗ ${issues.length} issue(s) found:`);
  issues.forEach((issue) => console.log(`  - ${issue}`));
  process.exit(1);
}
