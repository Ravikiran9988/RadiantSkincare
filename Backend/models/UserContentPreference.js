const mongoose = require('mongoose');

const userContentPreferenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, unique: true, index: true },
    interests: {
      type: [{ type: String, trim: true, maxLength: 60 }],
      default: [],
    },
    climatePreference: {
      type: String,
      enum: ['', 'hot', 'humid', 'dry', 'cold', 'mild'],
      default: '',
    },
    dismissedContentIds: {
      type: [{ type: String, trim: true, maxLength: 80 }],
      default: [],
    },
    viewedContentIds: {
      type: [{ type: String, trim: true, maxLength: 80 }],
      default: [],
    },
    readContentIds: {
      type: [{ type: String, trim: true, maxLength: 80 }],
      default: [],
    },
    hideAchievements: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const UserContentPreference =
  mongoose.models.UserContentPreference ||
  mongoose.model('UserContentPreference', userContentPreferenceSchema);

module.exports = UserContentPreference;
