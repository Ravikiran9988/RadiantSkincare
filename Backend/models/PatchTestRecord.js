const mongoose = require('mongoose');

const PATCH_TEST_STATUSES = [
  'not_started',
  'in_progress',
  'no_reaction_reported',
  'reaction_reported',
  'discontinued',
  'completed_with_caution',
];

const observationSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxLength: 600 },
    reactionNoted: { type: Boolean, default: false },
    recordedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const patchTestRecordSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    shelfItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShelfProduct', default: null },
    catalogProductId: { type: String, trim: true, maxLength: 60, default: null },
    productName: { type: String, required: true, trim: true, maxLength: 160 },
    status: { type: String, enum: PATCH_TEST_STATUSES, default: 'not_started', index: true },
    startedAt: { type: Date, default: null },
    followUpAt: { type: Date, default: null },
    instructions: { type: String, trim: true, maxLength: 1000, default: '' },
    observations: { type: [observationSchema], default: [] },
    reactionDetails: { type: String, trim: true, maxLength: 600, default: '' },
    decision: {
      type: String,
      enum: ['undecided', 'proceed', 'pause', 'discontinue'],
      default: 'undecided',
    },
  },
  { timestamps: true }
);

patchTestRecordSchema.index({ userId: 1, createdAt: -1 });

const PatchTestRecord =
  mongoose.models.PatchTestRecord || mongoose.model('PatchTestRecord', patchTestRecordSchema);

module.exports = PatchTestRecord;
module.exports.PATCH_TEST_STATUSES = PATCH_TEST_STATUSES;
