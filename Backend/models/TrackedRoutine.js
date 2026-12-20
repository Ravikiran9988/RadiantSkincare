const { createPgModel } = require('../db/pgModel');

const ROUTINE_TYPES = ['skincare', 'haircare', 'custom'];
const ROUTINE_STATUSES = ['active', 'paused', 'archived'];
const ROUTINE_TIME_SLOTS = ['AM', 'PM', 'AM | PM', 'wash_day', 'between_wash', 'weekly', 'custom'];
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const Model = createPgModel('TrackedRoutine', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
module.exports.ROUTINE_TYPES = ROUTINE_TYPES;
module.exports.ROUTINE_STATUSES = ROUTINE_STATUSES;
module.exports.ROUTINE_TIME_SLOTS = ROUTINE_TIME_SLOTS;
module.exports.WEEKDAY_NAMES = WEEKDAY_NAMES;
