const mongoose = require('mongoose');

const CONTENT_TYPES = [
  'article',
  'beginner_guide',
  'quick_tip',
  'ingredient_spotlight',
  'myth_fact',
  'usage_guide',
  'faq',
  'seasonal_guide',
];

const PUBLICATION_STATUSES = ['published', 'draft', 'review_needed'];
const EVIDENCE_LEVELS = ['established_cosmetic', 'common_practice', 'limited_or_uncertain'];

const contentItemSchema = new mongoose.Schema(
  {
    contentId: { type: String, required: true, unique: true, trim: true, maxLength: 80 },
    title: { type: String, required: true, trim: true, maxLength: 180 },
    summary: { type: String, required: true, trim: true, maxLength: 400 },
    body: { type: String, required: true, maxLength: 12000 },
    domain: { type: String, enum: ['skincare', 'haircare', 'ingredients', 'self_care'], required: true },
    category: { type: String, required: true, trim: true, maxLength: 80 },
    topic: { type: String, trim: true, maxLength: 80, default: '' },
    contentType: { type: String, enum: CONTENT_TYPES, required: true },
    tags: { type: [{ type: String, trim: true, maxLength: 40 }], default: [] },
    skinTypes: { type: [String], default: [] },
    concerns: { type: [String], default: [] },
    hairTypes: { type: [String], default: [] },
    porosities: { type: [String], default: [] },
    scalpTypes: { type: [String], default: [] },
    climates: { type: [String], default: [] },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'all'], default: 'beginner' },
    sourceReference: { type: String, trim: true, maxLength: 240, default: 'General cosmetic education' },
    evidenceLevel: { type: String, enum: EVIDENCE_LEVELS, default: 'common_practice' },
    authorAttribution: { type: String, trim: true, maxLength: 120, default: 'RadiantSkincare Editorial' },
    publicationStatus: { type: String, enum: PUBLICATION_STATUSES, default: 'draft', index: true },
    reviewStatus: { type: String, enum: ['approved', 'pending_review', 'needs_update'], default: 'pending_review' },
    lastReviewedAt: { type: String, default: null },
  },
  { timestamps: true }
);

contentItemSchema.index({ publicationStatus: 1, domain: 1, contentType: 1 });
contentItemSchema.index({ tags: 1 });

const ContentItem =
  mongoose.models.ContentItem || mongoose.model('ContentItem', contentItemSchema);

module.exports = ContentItem;
module.exports.CONTENT_TYPES = CONTENT_TYPES;
module.exports.PUBLICATION_STATUSES = PUBLICATION_STATUSES;
module.exports.EVIDENCE_LEVELS = EVIDENCE_LEVELS;
