const mongoose = require('mongoose');

const savedProductItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    productId: { type: String, required: true, trim: true, uppercase: true, maxLength: 40 },
    domain: { type: String, enum: ['skincare', 'haircare'], default: 'skincare' },
    note: { type: String, trim: true, maxLength: 300, default: '' },
  },
  { timestamps: true }
);

savedProductItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

const SavedProductItem =
  mongoose.models.SavedProductItem || mongoose.model('SavedProductItem', savedProductItemSchema);

module.exports = SavedProductItem;
