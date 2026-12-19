const mongoose = require('mongoose');

const USER_ROLES = ['user', 'admin', 'super_admin'];
const FOCUS_AREAS = ['skincare', 'haircare', 'ingredients', 'routines'];
const ROUTINE_COMPLEXITY = ['minimal', 'balanced', 'detailed'];
const FRAGRANCE_PREFERENCES = ['no_preference', 'fragrance_free'];
const BUDGET_RANGES = ['any', 'budget', 'mid_range', 'premium'];
const CLIMATE_PREFERENCES = ['', 'humid', 'dry', 'sunny', 'cold', 'mild'];

const analysisEntrySchema = new mongoose.Schema({
  skinType: { type: String, trim: true, default: '' },
  skinIssues: { type: String, trim: true, default: '' },
  result: { type: String, trim: true, default: '' },
  confidence: { type: Number, min: 0, max: 100, default: null },
  source: { type: String, trim: true, default: 'ai' },
  date: { type: Date, default: Date.now },
});

const routineStepSchema = new mongoose.Schema({
  step: { type: String, trim: true, required: true },
  done: { type: Boolean, default: false },
  timeOfDay: { type: String, enum: ['AM', 'PM', 'AM | PM'], default: 'AM | PM' },
  productId: { type: String, trim: true, default: null },
  productName: { type: String, trim: true, default: null },
});

const onboardingSchema = new mongoose.Schema(
  {
    completed: { type: Boolean, default: false },
    skipped: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
  },
  { _id: false }
);

const preferencesSchema = new mongoose.Schema(
  {
    displayName: { type: String, trim: true, maxLength: 80, default: '' },
    focusAreas: {
      type: [{ type: String, enum: FOCUS_AREAS }],
      default: [],
    },
    routineComplexity: {
      type: String,
      enum: ROUTINE_COMPLEXITY,
      default: 'balanced',
    },
    fragrancePreference: {
      type: String,
      enum: FRAGRANCE_PREFERENCES,
      default: 'no_preference',
    },
    budgetRange: {
      type: String,
      enum: BUDGET_RANGES,
      default: 'any',
    },
    climatePreference: {
      type: String,
      enum: CLIMATE_PREFERENCES,
      default: '',
    },
  },
  { _id: false }
);

const privacySchema = new mongoose.Schema(
  {
    aiConsentAcknowledged: { type: Boolean, default: false },
    marketingEmails: { type: Boolean, default: false },
    productUpdates: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      maxLength: 80,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxLength: 160,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: USER_ROLES,
      default: 'user',
      index: true,
    },

    adminPermissions: {
      type: [{ type: String, trim: true, maxLength: 80 }],
      default: [],
    },

    // Distinguishes an intentionally empty permission set from legacy accounts
    // that have not yet had delegated permissions explicitly configured.
    adminPermissionsConfigured: {
      type: Boolean,
      default: false,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },

    isSuspended: {
      type: Boolean,
      default: false,
      index: true,
    },

    suspendedAt: {
      type: Date,
      default: null,
    },

    suspensionReason: {
      type: String,
      trim: true,
      maxLength: 300,
      default: '',
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    tokenVersion: {
      type: Number,
      default: 0,
    },

    pendingEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
      select: false,
    },

    // Legacy unused field kept select: false for backward compatibility
    otp: {
      type: String,
      default: null,
      select: false,
    },

    onboarding: {
      type: onboardingSchema,
      default: () => ({}),
    },

    preferences: {
      type: preferencesSchema,
      default: () => ({}),
    },

    privacy: {
      type: privacySchema,
      default: () => ({}),
    },

    // Real-time Dashboard:
    analysisHistory: [analysisEntrySchema],
    routineChecklist: [routineStepSchema],
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isSuspended: 1, createdAt: -1 });

const User1 = mongoose.models.User1 || mongoose.model('User1', userSchema);

module.exports = User1;
module.exports.USER_ROLES = USER_ROLES;
module.exports.FOCUS_AREAS = FOCUS_AREAS;
module.exports.ROUTINE_COMPLEXITY = ROUTINE_COMPLEXITY;
module.exports.FRAGRANCE_PREFERENCES = FRAGRANCE_PREFERENCES;
module.exports.BUDGET_RANGES = BUDGET_RANGES;
module.exports.CLIMATE_PREFERENCES = CLIMATE_PREFERENCES;
