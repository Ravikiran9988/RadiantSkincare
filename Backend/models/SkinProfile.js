const mongoose = require('mongoose');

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

const profileConcernSchema = new mongoose.Schema(
  {
    value: {
      type: String,
      enum: SKIN_CONCERNS,
      required: true,
    },
    ...originField(),
  },
  { _id: false }
);

const profileHistorySchema = new mongoose.Schema(
  {
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    changedAt: { type: Date, default: Date.now },
    changeSource: { type: String, trim: true, maxLength: 60, default: 'profile_update' },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SkinAssessment',
      default: null,
    },
  },
  { _id: false }
);

const skinProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User1',
      required: true,
      unique: true,
      index: true,
    },
    skinType: {
      value: { type: String, enum: SKIN_TYPES, default: 'Uncertain' },
      ...originField(),
    },
    concerns: {
      type: [profileConcernSchema],
      default: [],
    },
    sensitivity: {
      value: { type: String, enum: SENSITIVITY_VALUES, default: 'Unknown' },
      ...originField(),
    },
    fitzpatrickType: {
      value: { type: String, enum: FITZPATRICK_TYPES, default: '' },
      ...originField(),
    },
    undertone: {
      value: { type: String, enum: UNDERTONES, default: '' },
      ...originField(),
    },
    climate: {
      value: { type: String, enum: CLIMATE_VALUES, default: '' },
      ...originField(),
    },
    notes: {
      type: String,
      trim: true,
      maxLength: 500,
      default: '',
    },
    history: {
      type: [profileHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

const SkinProfile = mongoose.models.SkinProfile || mongoose.model('SkinProfile', skinProfileSchema);

module.exports = SkinProfile;
module.exports.SKIN_TYPES = SKIN_TYPES;
module.exports.SKIN_CONCERNS = SKIN_CONCERNS;
module.exports.FIELD_ORIGINS = FIELD_ORIGINS;
module.exports.SENSITIVITY_VALUES = SENSITIVITY_VALUES;
module.exports.FITZPATRICK_TYPES = FITZPATRICK_TYPES;
module.exports.UNDERTONES = UNDERTONES;
module.exports.CLIMATE_VALUES = CLIMATE_VALUES;
