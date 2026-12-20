const { createPgModel } = require('../db/pgModel');

const { REMINDER_CATEGORIES } = require('./ReminderPreference');

const NOTIFICATION_STATUSES = ['unread', 'read', 'snoozed', 'dismissed'];

const Model = createPgModel('InAppNotification', {"uniqueFields":[["userId","dedupeKey"]],"hiddenFields":[]});

module.exports = Model;
module.exports.NOTIFICATION_STATUSES = NOTIFICATION_STATUSES;
