const mongoose = require('mongoose');

const SAVABLE_ITEM_TYPES = [
  'tip',
  'article',
  'guide',
  'ingredient_spotlight',
  'faq',
  'challenge',
  'content',
];

const savedContentItemSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    itemType: { type: String, enum: SAVABLE_ITEM_TYPES, required: true },
    itemId: { type: String, required: true, trim: true, maxLength: 80 },
    title: { type: String, required: true, trim: true, maxLength: 180 },
    category: { type: String, trim: true, maxLength: 80, default: '' },
    domain: { type: String, trim: true, maxLength: 40, default: 'self_care' },
  },
  { timestamps: true }
);

savedContentItemSchema.index({ userId: 1, itemType: 1, itemId: 1 }, { unique: true });

const SavedContentItem =
  mongoose.models.SavedContentItem ||
  mongoose.model('SavedContentItem', savedContentItemSchema);

module.exports = SavedContentItem;
module.exports.SAVABLE_ITEM_TYPES = SAVABLE_ITEM_TYPES;
