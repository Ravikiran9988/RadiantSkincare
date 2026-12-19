const mongoose = require('mongoose');

const savedIngredientAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    label: { type: String, trim: true, maxLength: 120, default: 'Untitled Ingredient Analysis' },
    domain: { type: String, enum: ['skincare', 'haircare', 'both'], default: 'skincare' },
    rawIngredientList: { type: String, required: true, maxLength: 5000 },
    analysisSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

savedIngredientAnalysisSchema.index({ userId: 1, createdAt: -1 });

const SavedIngredientAnalysis =
  mongoose.models.SavedIngredientAnalysis ||
  mongoose.model('SavedIngredientAnalysis', savedIngredientAnalysisSchema);

module.exports = SavedIngredientAnalysis;
