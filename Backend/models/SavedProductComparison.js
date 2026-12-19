const mongoose = require('mongoose');

const savedProductComparisonSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    label: { type: String, trim: true, maxLength: 120, default: 'Product Comparison' },
    productIds: {
      type: [String],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 2 && arr.length <= 4,
        message: 'A comparison must include between 2 and 4 products.',
      },
      required: true,
    },
    domain: { type: String, enum: ['skincare', 'haircare', 'mixed'], default: 'skincare' },
  },
  { timestamps: true }
);

savedProductComparisonSchema.index({ userId: 1, createdAt: -1 });

const SavedProductComparison =
  mongoose.models.SavedProductComparison ||
  mongoose.model('SavedProductComparison', savedProductComparisonSchema);

module.exports = SavedProductComparison;
