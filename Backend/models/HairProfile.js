const { createPgModel } = require('../db/pgModel');

const HAIR_TYPES = ['Straight', 'Wavy', 'Curly', 'Coily', 'Unknown'];
const HAIR_SUBCATEGORIES = [
  '',
  '1A', '1B', '1C',
  '2A', '2B', '2C',
  '3A', '3B', '3C',
  '4A', '4B', '4C',
];
const HAIR_SUBCATEGORIES_BY_TYPE = {
  Straight: ['1A', '1B', '1C'],
  Wavy: ['2A', '2B', '2C'],
  Curly: ['3A', '3B', '3C'],
  Coily: ['4A', '4B', '4C'],
  Unknown: [],
};
const HAIR_POROSITIES = ['Low', 'Medium', 'High', 'Unknown'];
const SCALP_TYPES = ['Oily', 'Dry', 'Balanced', 'Combination', 'Sensitive', 'Unknown'];
const HAIR_CONCERNS = [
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
const HAIR_LENGTHS = ['', 'Short', 'Medium', 'Long', 'Very long', 'Not sure'];
const HAIR_DENSITIES = ['', 'Low', 'Medium', 'High', 'Not sure'];
const STRAND_THICKNESSES = ['', 'Fine', 'Medium', 'Coarse', 'Not sure'];
const CHEMICAL_HISTORIES = ['None', 'Color-treated', 'Bleached/Lightened', 'Relaxed/Straightened', 'Permed', 'Not sure'];
const HEAT_STYLING_FREQUENCIES = ['', 'Never/Rarely', 'Occasionally', 'Weekly', 'Frequently', 'Not sure'];
const WASH_FREQUENCY_PREFERENCES = ['', 'Daily', 'Every other day', '2-3 times/week', 'Weekly', 'Less than weekly', 'Flexible'];
const FRAGRANCE_PREFERENCES = ['no_preference', 'fragrance_free'];
const HAIR_GOALS = [
  'Hydration & softness',
  'Frizz control',
  'Curl/wave definition',
  'Volume & bounce',
  'Shine & smoothness',
  'Gentle scalp comfort',
  'Reduced buildup',
  'Low-maintenance care',
  'Strength & breakage care',
];
const HAIR_FIELD_ORIGINS = ['self_reported', 'manual_estimated', 'unknown'];

const originMeta = () => ({
  origin: {
    type: String,
    enum: HAIR_FIELD_ORIGINS,
    default: 'unknown',
  },
  sourceAssessmentId: {
    type: String,
    trim: true,
    maxLength: 80,
    default: null,
  },
  updatedAt: { type: Date, default: null },
});

const Model = createPgModel('HairProfile', {"uniqueFields":["userId"],"hiddenFields":[]});

module.exports = Model;
module.exports.HAIR_TYPES = HAIR_TYPES;
module.exports.HAIR_SUBCATEGORIES = HAIR_SUBCATEGORIES;
module.exports.HAIR_SUBCATEGORIES_BY_TYPE = HAIR_SUBCATEGORIES_BY_TYPE;
module.exports.HAIR_POROSITIES = HAIR_POROSITIES;
module.exports.SCALP_TYPES = SCALP_TYPES;
module.exports.HAIR_CONCERNS = HAIR_CONCERNS;
module.exports.HAIR_LENGTHS = HAIR_LENGTHS;
module.exports.HAIR_DENSITIES = HAIR_DENSITIES;
module.exports.STRAND_THICKNESSES = STRAND_THICKNESSES;
module.exports.CHEMICAL_HISTORIES = CHEMICAL_HISTORIES;
module.exports.HEAT_STYLING_FREQUENCIES = HEAT_STYLING_FREQUENCIES;
module.exports.WASH_FREQUENCY_PREFERENCES = WASH_FREQUENCY_PREFERENCES;
module.exports.FRAGRANCE_PREFERENCES = FRAGRANCE_PREFERENCES;
module.exports.HAIR_GOALS = HAIR_GOALS;
module.exports.HAIR_FIELD_ORIGINS = HAIR_FIELD_ORIGINS;
