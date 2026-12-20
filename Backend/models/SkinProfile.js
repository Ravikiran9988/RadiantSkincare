const { createPgModel } = require('../db/pgModel');

const SKIN_TYPES = ['Oily', 'Dry', 'Normal', 'Combination', 'Sensitive', 'Uncertain'];
const SKIN_CONCERNS = [
  'Acne & Breakouts',
  'Dark Spots',
  'Dryness',
  'Redness',
  'Sensitivity',
  'Pores',
  'Signs of Aging',
  'Oiliness',
  'Dehydration',
  'Dullness',
  'Uneven Texture',
];
const FIELD_ORIGINS = ['self_reported', 'manual_estimated', 'ai_estimated', 'unknown'];
const SENSITIVITY_VALUES = ['Yes', 'No', 'Unsure', 'Unknown'];
const FITZPATRICK_TYPES = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'Unsure'];
const UNDERTONES = ['', 'Warm', 'Cool', 'Neutral', 'Unsure'];
const CLIMATE_VALUES = ['', 'humid', 'dry', 'sunny', 'cold', 'mild'];

const originField = (extra = {}) => ({
  origin: {
    type: String,
    enum: FIELD_ORIGINS,
    default: 'unknown',
  },
  confidence: { type: Number, min: 0, max: 100, default: null },
  sourceAssessmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SkinAssessment',
    default: null,
  },
  updatedAt: { type: Date, default: null },
  ...extra,
});

const Model = createPgModel('SkinProfile', {"uniqueFields":["userId"],"hiddenFields":[]});

module.exports = Model;
module.exports.SKIN_TYPES = SKIN_TYPES;
module.exports.SKIN_CONCERNS = SKIN_CONCERNS;
module.exports.FIELD_ORIGINS = FIELD_ORIGINS;
module.exports.SENSITIVITY_VALUES = SENSITIVITY_VALUES;
module.exports.FITZPATRICK_TYPES = FITZPATRICK_TYPES;
module.exports.UNDERTONES = UNDERTONES;
module.exports.CLIMATE_VALUES = CLIMATE_VALUES;
