const { createPgModel } = require('../db/pgModel');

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

const Model = createPgModel('BeautyJournalEntry', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
module.exports.JOURNAL_ENTRY_TYPES = JOURNAL_ENTRY_TYPES;
