const mongoose = require('mongoose');

const challengeDefinitionSchema = new mongoose.Schema(
  {
    challengeId: { type: String, required: true, unique: true, trim: true, maxLength: 80 },
    title: { type: String, required: true, trim: true, maxLength: 160 },
    description: { type: String, required: true, trim: true, maxLength: 600 },
    category: { type: String, enum: ['skincare', 'haircare', 'self_care'], required: true },
    durationDays: { type: Number, required: true, min: 1, max: 60 },
    activities: {
      type: [
        {
          activityId: { type: String, required: true },
          label: { type: String, required: true },
          guidance: { type: String, default: '' },
        },
      ],
      default: [],
    },
    completionCriteria: { type: String, required: true, trim: true, maxLength: 300 },
    relatedContentIds: { type: [String], default: [] },
    publicationStatus: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
  },
  { timestamps: true }
);

const ChallengeDefinition =
  mongoose.models.ChallengeDefinition ||
  mongoose.model('ChallengeDefinition', challengeDefinitionSchema);

module.exports = ChallengeDefinition;
