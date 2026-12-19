const mongoose = require('mongoose');

const JOURNAL_ENTRY_TYPES = [
  'daily_skincare',
  'daily_haircare',
  'skin_observation',
  'hair_observation',
  'product_experience',
  'routine_experience',
  'product_introduction',
  'patch_test_reflection',
  'personal_goal',
  'general_note',
];

const beautyJournalEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User1', required: true, index: true },
    title: { type: String, required: true, trim: true, maxLength: 160 },
    entryType: { type: String, enum: JOURNAL_ENTRY_TYPES, default: 'general_note', index: true },
    entryDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true }, // YYYY-MM-DD
    skinObservations: { type: String, trim: true, maxLength: 2000, default: '' },
    hairObservations: { type: String, trim: true, maxLength: 2000, default: '' },
    notes: { type: String, trim: true, maxLength: 5000, default: '' },
    mood: { type: String, trim: true, maxLength: 80, default: '' },
    tags: {
      type: [{ type: String, trim: true, maxLength: 40 }],
      default: [],
    },
    productNames: {
      type: [{ type: String, trim: true, maxLength: 160 }],
      default: [],
    },
    shelfItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'ShelfProduct', default: null },
    catalogProductId: { type: String, trim: true, maxLength: 60, default: null },
    routineId: { type: mongoose.Schema.Types.ObjectId, ref: 'TrackedRoutine', default: null },
  },
  { timestamps: true }
);

beautyJournalEntrySchema.index({ userId: 1, entryDate: -1, createdAt: -1 });
beautyJournalEntrySchema.index({ userId: 1, entryType: 1 });
beautyJournalEntrySchema.index({ userId: 1, tags: 1 });

const BeautyJournalEntry =
  mongoose.models.BeautyJournalEntry ||
  mongoose.model('BeautyJournalEntry', beautyJournalEntrySchema);

module.exports = BeautyJournalEntry;
module.exports.JOURNAL_ENTRY_TYPES = JOURNAL_ENTRY_TYPES;
