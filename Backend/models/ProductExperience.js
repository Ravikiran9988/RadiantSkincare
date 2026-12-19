const mongoose = require('mongoose');

const EXPERIENCE_SUITABILITY = [
  'liked',
  'neutral',
  'mixed',
  'did_not_suit',
  'discomfort_reported',
  'undecided',
];

const productExperienceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    shelfItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShelfProduct', default: null },
    catalogProductId: { type: String, trim: true, maxLength: 60, default: null },
    productName: { type: String, required: true, trim: true, maxLength: 160 },
    domain: { type: String, enum: ['skincare', 'haircare', 'other'], default: 'skincare' },
    startedDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/, default: null },
    stoppedDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/, default: null },
    perceivedSuitability: { type: String, enum: EXPERIENCE_SUITABILITY, default: 'undecided' },
    discomfortReported: { type: Boolean, default: false },
    discontinued: { type: Boolean, default: false },
    reasonForChange: { type: String, trim: true, maxLength: 400, default: '' },
    notes: { type: String, trim: true, maxLength: 1500, default: '' },
  },
  { timestamps: true }
);

productExperienceSchema.index({ userId: 1, createdAt: -1 });

const ProductExperience =
  mongoose.models.ProductExperience ||
  mongoose.model('ProductExperience', productExperienceSchema);

module.exports = ProductExperience;
module.exports.EXPERIENCE_SUITABILITY = EXPERIENCE_SUITABILITY;
