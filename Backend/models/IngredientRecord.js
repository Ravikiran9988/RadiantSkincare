const mongoose = require('mongoose');

const EVIDENCE_LEVELS = ['established_cosmetic', 'common_practice', 'limited_or_uncertain'];
const INGREDIENT_DOMAINS = ['skincare', 'haircare', 'both'];

const ingredientRecordSchema = new mongoose.Schema(
  {
    ingredientId: { type: String, required: true, unique: true, trim: true, lowercase: true, maxLength: 80, index: true },
    name: { type: String, required: true, trim: true, maxLength: 120 },
    aliases: { type: [String], default: [] },
    category: { type: String, required: true, trim: true, maxLength: 80, index: true },
    domain: { type: String, enum: INGREDIENT_DOMAINS, default: 'skincare', index: true },
    generalFunction: { type: String, required: true, trim: true, maxLength: 600 },
    commonUses: { type: [String], default: [] },
    skincareRelevance: { type: String, trim: true, maxLength: 600, default: null },
    haircareRelevance: { type: String, trim: true, maxLength: 600, default: null },
    suitabilityConsiderations: { type: String, trim: true, maxLength: 600, default: '' },
    irritationConsiderations: { type: String, trim: true, maxLength: 600, default: '' },
    usageGuidance: { type: String, trim: true, maxLength: 600, default: '' },
    precautions: { type: [String], default: [] },
    sourceReference: { type: String, trim: true, maxLength: 300, default: '' },
    evidenceLevel: { type: String, enum: EVIDENCE_LEVELS, default: 'established_cosmetic' },
    lastReviewedAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const IngredientRecord =
  mongoose.models.IngredientRecord || mongoose.model('IngredientRecord', ingredientRecordSchema);

module.exports = IngredientRecord;
module.exports.EVIDENCE_LEVELS = EVIDENCE_LEVELS;
module.exports.INGREDIENT_DOMAINS = INGREDIENT_DOMAINS;
