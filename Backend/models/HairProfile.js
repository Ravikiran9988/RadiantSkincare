const mongoose = require('mongoose');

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

const hairConcernSchema = new mongoose.Schema(
  {
    value: { type: String, enum: HAIR_CONCERNS, required: true },
    ...originMeta(),
  },
  { _id: false }
);

const hairPreferencesSchema = new mongoose.Schema(
  {
    length: { type: String, enum: HAIR_LENGTHS, default: '' },
    density: { type: String, enum: HAIR_DENSITIES, default: '' },
    strandThickness: { type: String, enum: STRAND_THICKNESSES, default: '' },
    chemicalHistory: {
      type: [{ type: String, enum: CHEMICAL_HISTORIES }],
      default: [],
    },
    heatStylingFrequency: { type: String, enum: HEAT_STYLING_FREQUENCIES, default: '' },
    washFrequencyPreference: { type: String, enum: WASH_FREQUENCY_PREFERENCES, default: '' },
    fragrancePreference: { type: String, enum: FRAGRANCE_PREFERENCES, default: 'no_preference' },
    productPreferences: { type: [String], default: [] },
    knownSensitivities: { type: [String], default: [] },
    goals: {
      type: [{ type: String, enum: HAIR_GOALS }],
      default: [],
    },
  },
  { _id: false }
);

const hairManualAssessmentEntrySchema = new mongoose.Schema(
  {
    assessmentId: { type: String, trim: true, required: true, maxLength: 80 },
    method: { type: String, default: 'manual' },
    certainty: { type: String, enum: ['clear', 'uncertain', 'insufficient'], default: 'uncertain' },
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
    result: { type: mongoose.Schema.Types.Mixed, default: {} },
    appliedToProfile: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const hairHistorySchema = new mongoose.Schema(
  {
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    changedAt: { type: Date, default: Date.now },
    changeSource: { type: String, trim: true, maxLength: 60, default: 'profile_update' },
    assessmentId: { type: String, trim: true, maxLength: 80, default: null },
  },
  { _id: false }
);

const hairProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User1',
      required: true,
      unique: true,
      index: true,
    },
    hairType: {
      value: { type: String, enum: HAIR_TYPES, default: 'Unknown' },
      subcategory: { type: String, enum: HAIR_SUBCATEGORIES, default: '' },
      ...originMeta(),
    },
    porosity: {
      value: { type: String, enum: HAIR_POROSITIES, default: 'Unknown' },
      ...originMeta(),
    },
    scalpType: {
      value: { type: String, enum: SCALP_TYPES, default: 'Unknown' },
      ...originMeta(),
    },
    concerns: {
      type: [hairConcernSchema],
      default: [],
    },
    preferences: {
      type: hairPreferencesSchema,
      default: () => ({}),
    },
    notes: {
      type: String,
      trim: true,
      maxLength: 500,
      default: '',
    },
    assessmentHistory: {
      type: [hairManualAssessmentEntrySchema],
      default: [],
    },
    history: {
      type: [hairHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

const HairProfile = mongoose.models.HairProfile || mongoose.model('HairProfile', hairProfileSchema);

module.exports = HairProfile;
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
