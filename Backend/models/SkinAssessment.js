const mongoose = require('mongoose');

const ASSESSMENT_STATUSES = [
  'PENDING',
  'PROCESSING',
  'COMPLETED',
  'PARTIAL',
  'UNAVAILABLE',
  'FAILED',
  'REQUIRES_REVIEW',
];
const ASSESSMENT_METHODS = ['manual', 'ai'];
const ASSESSMENT_ORIGINS = ['self_reported', 'manual_estimated', 'ai_estimated', 'unknown'];

const assessmentConcernSchema = new mongoose.Schema(
  {
    value: { type: String, trim: true, maxLength: 80, required: true },
    origin: { type: String, enum: ASSESSMENT_ORIGINS, default: 'ai_estimated' },
    confidence: { type: Number, min: 0, max: 100, default: null },
    rawLabel: { type: String, trim: true, maxLength: 120, default: null },
  },
  { _id: false }
);

const modelVersionSchema = new mongoose.Schema(
  {
    role: { type: String, trim: true, maxLength: 40, required: true },
    model: { type: String, trim: true, maxLength: 160, required: true },
  },
  { _id: false }
);

const skinAssessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User1',
      required: true,
      index: true,
    },
    method: {
      type: String,
      enum: ASSESSMENT_METHODS,
      required: true,
    },
    status: {
      type: String,
      enum: ASSESSMENT_STATUSES,
      default: 'PENDING',
      index: true,
    },
    analysisType: {
      type: String,
      trim: true,
      maxLength: 80,
      default: 'Complete Skin Analysis',
    },
    clientRequestId: {
      type: String,
      trim: true,
      maxLength: 100,
    },
    input: {
      notes: { type: String, trim: true, maxLength: 500, default: '' },
      answers: { type: mongoose.Schema.Types.Mixed, default: null },
      selfReported: {
        skinType: { type: String, trim: true, maxLength: 40, default: '' },
        concerns: { type: [String], default: [] },
        sensitivity: { type: String, trim: true, maxLength: 20, default: '' },
      },
    },
    result: {
      skinType: {
        value: { type: String, trim: true, maxLength: 40, default: null },
        origin: { type: String, enum: ASSESSMENT_ORIGINS, default: 'unknown' },
        confidence: { type: Number, min: 0, max: 100, default: null },
        uncertain: { type: Boolean, default: false },
      },
      concerns: { type: [assessmentConcernSchema], default: [] },
      unclassifiedCount: { type: Number, min: 0, default: 0 },
      signals: {
        hydration: { type: Number, min: 0, max: 100, default: null },
        structure: { type: Number, min: 0, max: 100, default: null },
        sunDamage: { type: Number, min: 0, max: 100, default: null },
        elasticity: { type: Number, min: 0, max: 100, default: null },
        available: { type: Boolean, default: false },
      },
      observations: { type: [String], default: [] },
      sensitivity: {
        value: { type: String, trim: true, maxLength: 20, default: null },
        origin: { type: String, enum: ASSESSMENT_ORIGINS, default: 'unknown' },
        confidence: { type: Number, min: 0, max: 100, default: null },
      },
      explanation: { type: String, trim: true, maxLength: 2000, default: '' },
      conflicts: { type: [String], default: [] },
      warnings: { type: [String], default: [] },
      limitations: { type: [String], default: [] },
      disclaimer: { type: String, trim: true, maxLength: 500, default: '' },
    },
    certainty: {
      type: String,
      enum: ['clear', 'uncertain', 'insufficient', 'unknown'],
      default: 'unknown',
    },
    confidence: { type: Number, min: 0, max: 100, default: null },
    source: { type: String, trim: true, maxLength: 60, default: 'manual-rules' },
    modelMeta: {
      provider: { type: String, trim: true, maxLength: 80, default: 'Radiant Skincare deterministic rules' },
      models: { type: [modelVersionSchema], default: [] },
      version: { type: String, trim: true, maxLength: 300, default: 'manual-rules-v1' },
    },
    image: {
      provided: { type: Boolean, default: false },
      format: { type: String, trim: true, maxLength: 12, default: null },
      mimeType: { type: String, trim: true, maxLength: 40, default: null },
      sizeBytes: { type: Number, min: 0, default: null },
      width: { type: Number, min: 1, default: null },
      height: { type: Number, min: 1, default: null },
      sha256: { type: String, trim: true, maxLength: 64, default: null },
      originalName: { type: String, trim: true, maxLength: 120, default: null },
      qualityWarnings: { type: [String], default: [] },
      retained: { type: Boolean, default: false },
      storageKey: { type: String, trim: true, maxLength: 120, default: null, select: false },
      retentionUntil: { type: Date, default: null },
      deletedAt: { type: Date, default: null },
    },
    consent: {
      given: { type: Boolean, default: false },
      givenAt: { type: Date, default: null },
      version: { type: String, trim: true, maxLength: 40, default: null },
      provider: { type: String, trim: true, maxLength: 80, default: null },
    },
    warnings: { type: [String], default: [] },
    limitations: { type: [String], default: [] },
    disclaimer: { type: String, trim: true, maxLength: 500, default: '' },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

skinAssessmentSchema.index({ userId: 1, createdAt: -1 });
skinAssessmentSchema.index(
  { userId: 1, clientRequestId: 1 },
  {
    unique: true,
    partialFilterExpression: { clientRequestId: { $type: 'string' } },
    name: 'unique_user_client_request',
  }
);

const SkinAssessment =
  mongoose.models.SkinAssessment || mongoose.model('SkinAssessment', skinAssessmentSchema);

module.exports = SkinAssessment;
module.exports.ASSESSMENT_STATUSES = ASSESSMENT_STATUSES;
module.exports.ASSESSMENT_METHODS = ASSESSMENT_METHODS;
module.exports.ASSESSMENT_ORIGINS = ASSESSMENT_ORIGINS;
