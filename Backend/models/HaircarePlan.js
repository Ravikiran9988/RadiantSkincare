const mongoose = require('mongoose');

const HAIR_PLAN_COMPLEXITIES = ['minimal', 'balanced'];
const HAIR_PLAN_STATUSES = ['draft', 'saved'];
const HAIR_ACTIVITY_LEVELS = ['', 'low', 'moderate', 'high'];
const TASK06_HAIR_CONTRACT_VERSION = 'haircare-plan-to-routine-v1';

const hairPlanStepSchema = new mongoose.Schema(
  {
    stepId: { type: String, trim: true, required: true, maxLength: 80 },
    order: { type: Number, min: 1, max: 20, required: true },
    group: { type: String, enum: ['wash_day', 'between_wash'], required: true },
    category: { type: String, trim: true, required: true, maxLength: 60 },
    stepName: { type: String, trim: true, required: true, maxLength: 120 },
    isCore: { type: Boolean, default: false },
    isOptional: { type: Boolean, default: true },
    isCustom: { type: Boolean, default: false },
    nonPersonalized: { type: Boolean, default: false },
    purpose: { type: String, trim: true, default: '', maxLength: 400 },
    whyRelevant: { type: String, trim: true, default: '', maxLength: 500 },
    suggestedProductId: { type: String, trim: true, default: null, maxLength: 40 },
    suggestedProductName: { type: String, trim: true, default: null, maxLength: 140 },
    suitability: { type: String, trim: true, default: null, maxLength: 120 },
    frequency: { type: String, trim: true, default: '', maxLength: 160 },
    usageGuidance: { type: mongoose.Schema.Types.Mixed, default: {} },
    precautions: { type: [String], default: [] },
    whatToLookFor: { type: String, trim: true, default: '', maxLength: 300 },
  },
  { _id: false }
);

const weeklyActivitySchema = new mongoose.Schema(
  {
    activityId: { type: String, trim: true, required: true, maxLength: 80 },
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    activityType: { type: String, trim: true, required: true, maxLength: 60 },
    title: { type: String, trim: true, required: true, maxLength: 120 },
    description: { type: String, trim: true, default: '', maxLength: 400 },
    frequencyNote: { type: String, trim: true, default: '', maxLength: 160 },
    isCore: { type: Boolean, default: false },
    isOptional: { type: Boolean, default: true },
    isCustom: { type: Boolean, default: false },
  },
  { _id: false }
);

const hairPlanHistorySchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    generatedAt: { type: Date, required: true },
    savedAt: { type: Date, default: Date.now },
    reason: { type: String, trim: true, maxLength: 120, default: 'regenerated' },
    hairType: { type: String, trim: true, maxLength: 40, default: 'Unknown' },
    porosity: { type: String, trim: true, maxLength: 40, default: 'Unknown' },
    scalpType: { type: String, trim: true, maxLength: 40, default: 'Unknown' },
    washFrequencyPreference: { type: String, trim: true, maxLength: 60, default: '' },
    weeklyActivityCount: { type: Number, default: 0 },
  },
  { _id: false }
);

const hairPlanPreferencesSchema = new mongoose.Schema(
  {
    planComplexity: { type: String, enum: HAIR_PLAN_COMPLEXITIES, default: 'balanced' },
    includeOptionalSteps: { type: Boolean, default: true },
    washFrequencyPreference: { type: String, trim: true, maxLength: 40, default: '' },
    activityLevel: { type: String, enum: HAIR_ACTIVITY_LEVELS, default: '' },
    climatePreference: {
      type: String,
      enum: ['', 'hot', 'humid', 'dry', 'cold', 'mild'],
      default: '',
    },
    fragrancePreference: {
      type: String,
      enum: ['no_preference', 'fragrance_free'],
      default: 'no_preference',
    },
    knownSensitivities: { type: [String], default: [] },
  },
  { _id: false }
);

const haircarePlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User1',
      required: true,
      unique: true,
      index: true,
    },
    version: { type: Number, min: 1, default: 1 },
    status: { type: String, enum: HAIR_PLAN_STATUSES, default: 'saved' },
    generatedAt: { type: Date, default: Date.now },
    task06ContractVersion: {
      type: String,
      default: TASK06_HAIR_CONTRACT_VERSION,
    },
    preferences: {
      type: hairPlanPreferencesSchema,
      default: () => ({}),
    },
    profileSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    washingSchedule: { type: mongoose.Schema.Types.Mixed, default: {} },
    washDaySteps: { type: [hairPlanStepSchema], default: [] },
    betweenWashSteps: { type: [hairPlanStepSchema], default: [] },
    weeklySchedule: { type: [weeklyActivitySchema], default: [] },
    seasonalGuidance: { type: mongoose.Schema.Types.Mixed, default: {} },
    warnings: { type: [String], default: [] },
    notices: { type: [String], default: [] },
    history: { type: [hairPlanHistorySchema], default: [] },
  },
  { timestamps: true }
);

const HaircarePlan =
  mongoose.models.HaircarePlan || mongoose.model('HaircarePlan', haircarePlanSchema);

module.exports = HaircarePlan;
module.exports.HAIR_PLAN_COMPLEXITIES = HAIR_PLAN_COMPLEXITIES;
module.exports.HAIR_PLAN_STATUSES = HAIR_PLAN_STATUSES;
module.exports.HAIR_ACTIVITY_LEVELS = HAIR_ACTIVITY_LEVELS;
module.exports.TASK06_HAIR_CONTRACT_VERSION = TASK06_HAIR_CONTRACT_VERSION;
