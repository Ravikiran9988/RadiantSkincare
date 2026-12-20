const { createPgModel } = require('../db/pgModel');

const { WEEKDAY_NAMES } = require('./TrackedRoutine');

const REMINDER_CATEGORIES = [
  'morning_skincare',
  'evening_skincare',
  'hair_wash',
  'hair_treatment',
  'product_application',
  'patch_test',
  'product_expiry',
  'custom',
];

const Model = createPgModel('ReminderPreference', {"uniqueFields":["userId"],"hiddenFields":[]});

module.exports = Model;
module.exports.REMINDER_CATEGORIES = REMINDER_CATEGORIES;
