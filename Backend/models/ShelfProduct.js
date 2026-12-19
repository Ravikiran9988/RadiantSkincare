const mongoose = require('mongoose');

const SHELF_STATUSES = ['using', 'not_using', 'finished', 'archived'];
const SHELF_DOMAINS = ['skincare', 'haircare', 'other'];

const shelfProductSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    sourceType: { type: String, enum: ['catalog', 'custom'], default: 'custom' },
    catalogProductId: { type: String, trim: true, maxLength: 60, default: null },
    name: { type: String, required: true, trim: true, maxLength: 160 },
    brand: { type: String, trim: true, maxLength: 120, default: null },
    domain: { type: String, enum: SHELF_DOMAINS, default: 'skincare' },
    category: { type: String, trim: true, maxLength: 80, default: 'Other' },
    productType: { type: String, trim: true, maxLength: 80, default: null },
    ingredientList: { type: String, trim: true, maxLength: 5000, default: '' },
    size: { type: String, trim: true, maxLength: 60, default: null },
    purchaseDate: { type: Date, default: null },
    openedDate: { type: Date, default: null },
    expiryDate: { type: Date, default: null }, // Manufacturer printed expiry date (never inferred)
    paoMonths: { type: Number, min: 1, max: 120, default: null }, // Manufacturer PAO e.g. 6, 12, 24
    status: { type: String, enum: SHELF_STATUSES, default: 'using', index: true },
    notes: { type: String, trim: true, maxLength: 1000, default: '' },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

shelfProductSchema.index({ userId: 1, status: 1, createdAt: -1 });
shelfProductSchema.index({ userId: 1, catalogProductId: 1 });

const ShelfProduct =
  mongoose.models.ShelfProduct || mongoose.model('ShelfProduct', shelfProductSchema);

module.exports = ShelfProduct;
module.exports.SHELF_STATUSES = SHELF_STATUSES;
module.exports.SHELF_DOMAINS = SHELF_DOMAINS;
