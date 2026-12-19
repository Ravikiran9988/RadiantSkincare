const mongoose = require('mongoose');

const PRODUCT_DOMAINS = ['skincare', 'haircare'];
const VERIFICATION_STATUSES = ['formulation_reference', 'unverified', 'verified'];
const CURRENCY_CODES = ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'JPY'];

const catalogProductSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true, trim: true, uppercase: true, maxLength: 40, index: true },
    productName: { type: String, required: true, trim: true, maxLength: 160 },
    description: { type: String, trim: true, maxLength: 1200, default: '' },
    domain: { type: String, enum: PRODUCT_DOMAINS, required: true, index: true },
    category: { type: String, required: true, trim: true, maxLength: 80, index: true },
    subcategory: { type: String, trim: true, maxLength: 80, default: '' },
    formulationType: { type: String, trim: true, maxLength: 80, default: '' },
    brand: { type: String, trim: true, maxLength: 120, default: null },
    manufacturer: { type: String, trim: true, maxLength: 120, default: null },
    skinTypes: { type: [String], default: [] },
    hairTypes: { type: [String], default: [] },
    porosities: { type: [String], default: [] },
    scalpTypes: { type: [String], default: [] },
    concerns: { type: [String], default: [] },
    goals: { type: [String], default: [] },
    fullIngredientList: { type: [String], default: [] },
    keyIngredients: { type: [String], default: [] },
    usageInstructions: { type: String, trim: true, maxLength: 1000, default: null },
    usageFrequency: { type: String, trim: true, maxLength: 200, default: null },
    routineTiming: { type: String, trim: true, maxLength: 40, default: null },
    precautions: { type: String, trim: true, maxLength: 1000, default: null },
    imageUrl: { type: String, trim: true, maxLength: 500, default: null },
    officialUrl: { type: String, trim: true, maxLength: 500, default: null },
    price: { type: Number, min: 0, default: null },
    currency: { type: String, enum: [...CURRENCY_CODES, null], default: null },
    sizeValue: { type: Number, min: 0, default: null },
    sizeUnit: { type: String, trim: true, maxLength: 20, default: null },
    availabilityCountries: { type: [String], default: [] },
    fragranceFree: { type: Boolean, default: null },
    nonComedogenic: { type: Boolean, default: null },
    hypoallergenic: { type: Boolean, default: null },
    clinicallyTested: { type: Boolean, default: null },
    dataSource: { type: String, trim: true, maxLength: 160, default: 'internal_seed' },
    lastVerifiedAt: { type: Date, default: null },
    verificationStatus: { type: String, enum: VERIFICATION_STATUSES, default: 'unverified', index: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

catalogProductSchema.index({ productName: 'text', brand: 'text', description: 'text', keyIngredients: 'text' });

const CatalogProduct =
  mongoose.models.CatalogProduct || mongoose.model('CatalogProduct', catalogProductSchema);

module.exports = CatalogProduct;
module.exports.PRODUCT_DOMAINS = PRODUCT_DOMAINS;
module.exports.VERIFICATION_STATUSES = VERIFICATION_STATUSES;
module.exports.CURRENCY_CODES = CURRENCY_CODES;
