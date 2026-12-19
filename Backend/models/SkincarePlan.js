const mongoose = require('mongoose');

const PLAN_COMPLEXITIES = ['minimal', 'balanced'];
const PLAN_STATUSES = ['draft', 'saved'];
const TASK06_CONTRACT_VERSION = 'skincare-plan-to-routine-v1';

const alternativeProductSchema = new mongoose.Schema(
  {
    productId: { type: String, trim: true, required: true, maxLength: 40 },
    productName: { type: String, trim: true, required: true, maxLength: 140 },
    productType: { type: String, trim: true, default: '', maxLength: 60 },
    suitability: { type: String, trim: true, default: '', maxLength: 120 },
    differenceNote: { type: String, trim: true, default: '', maxLength: 260 },
    price: { type: Number, default: null },
    keyIngredients: { type: [String], default: [] },
    unavailableFields: { type: [String], default: [] },
  },
  { _id: false }
);

const planStepSchema = new mongoose.Schema(
  {
    stepId: { type: String, trim: true, required: true, maxLength: 80 },
    order: { type: Number, min: 1, max: 20, required: true },
    timeOfDay: { type: String, enum: ['AM', 'PM'], required: true },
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
    selectedProductUnavailable: { type: Boolean, default: false },
    selectedSuitability: { type: String, trim: true, default: null, maxLength: 120 },
    selectedKeyIngredients: { type: [String], default: [] },
    alternatives: { type: [alternativeProductSchema], default: [] },
    usageGuidance: { type: mongoose.Schema.Types.Mixed, default: {} },
    cautions: { type: [String], default: [] },
    unavailableFields: { type: [String], default: [] },
  },
  { _id: false }
);

const planHistoryEntrySchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    generatedAt: { type: Date, required: true },
    savedAt: { type: Date, default: Date.now },
    reason: { type: String, trim: true, maxLength: 120, default: 'regenerated' },
    effectiveSkinType: { type: String, trim: true, maxLength: 40, default: 'Uncertain' },
    effectiveConcerns: { type: [String], default: [] },
    amStepCount: { type: Number, default: 0 },
    pmStepCount: { type: Number, default: 0 },
  },
  { _id: false }
);

const planPreferencesSchema = new mongoose.Schema(
  {
    planComplexity: { type: String, enum: PLAN_COMPLEXITIES, default: 'balanced' },
    includeOptionalActives: { type: Boolean, default: true },
    fragrancePreference: {
      type: String,
      enum: ['no_preference', 'fragrance_free'],
      default: 'no_preference',
    },
    budgetRange: {
      type: String,
      enum: ['any', 'budget', 'mid_range', 'premium'],
      default: 'any',
    },
    climatePreference: {
      type: String,
      enum: ['', 'hot', 'humid', 'dry', 'sunny', 'cold', 'mild'],
      default: '',
    },
    exclusions: { type: [String], default: [] },
  },
  { _id: false }
);

const skincarePlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User1',
      required: true,
      unique: true,
      index: true,
    },
    version: { type: Number, min: 1, default: 1 },
    status: { type: String, enum: PLAN_STATUSES, default: 'saved' },
    generatedAt: { type: Date, default: Date.now },
    task06ContractVersion: {
      type: String,
      default: TASK06_CONTRACT_VERSION,
    },
    preferences: {
      type: planPreferencesSchema,
      default: () => ({}),
    },
    profileSnapshot: { type: mongoose.Schema.Types.Mixed, default: {} },
    suggestedFocus: { type: [String], default: [] },
    recommendedCategories: { type: [String], default: [] },
    amSteps: { type: [planStepSchema], default: [] },
    pmSteps: { type: [planStepSchema], default: [] },
    seasonalGuidance: { type: mongoose.Schema.Types.Mixed, default: {} },
    warnings: { type: [String], default: [] },
    conflicts: { type: [String], default: [] },
    dataNotices: { type: [String], default: [] },
    educationalNotes: { type: [String], default: [] },
    history: { type: [planHistoryEntrySchema], default: [] },
  },
  { timestamps: true }
);

const SkincarePlan =
  mongoose.models.SkincarePlan || mongoose.model('SkincarePlan', skincarePlanSchema);

module.exports = SkincarePlan;
module.exports.PLAN_COMPLEXITIES = PLAN_COMPLEXITIES;
module.exports.PLAN_STATUSES = PLAN_STATUSES;
module.exports.TASK06_CONTRACT_VERSION = TASK06_CONTRACT_VERSION;
