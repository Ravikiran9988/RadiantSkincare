const mongoose = require('mongoose');

const platformSettingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    publicPlatformName: { type: String, trim: true, maxLength: 100, default: 'RadiantSkincare' },
    supportEmail: { type: String, trim: true, maxLength: 160, default: '' },
    requireContentReview: { type: Boolean, default: true },
    maintenanceBanner: { type: String, trim: true, maxLength: 400, default: '' },
    featureFlags: {
      enableChallenges: { type: Boolean, default: true },
      enableIngredientSpotlights: { type: Boolean, default: true },
      enableProductComparison: { type: Boolean, default: true },
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', default: null },
  },
  { timestamps: true }
);

const PlatformSetting =
  mongoose.models.PlatformSetting || mongoose.model('PlatformSetting', platformSettingSchema);

module.exports = PlatformSetting;
