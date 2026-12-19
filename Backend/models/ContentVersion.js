const mongoose = require('mongoose');

const contentVersionSchema = new mongoose.Schema(
  {
    resourceType: {
      type: String,
      enum: ['content', 'product', 'ingredient', 'challenge'],
      required: true,
      index: true,
    },
    resourceId: { type: String, required: true, trim: true, maxLength: 100, index: true },
    versionNumber: { type: Number, required: true, min: 1 },
    editorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', default: null },
    editorRole: { type: String, trim: true, maxLength: 40, default: 'admin' },
    changeSummary: { type: String, trim: true, maxLength: 300, default: '' },
    publicationState: { type: String, trim: true, maxLength: 60, default: '' },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

contentVersionSchema.index({ resourceType: 1, resourceId: 1, versionNumber: -1 });

const ContentVersion =
  mongoose.models.ContentVersion || mongoose.model('ContentVersion', contentVersionSchema);

module.exports = ContentVersion;
