const { createPgModel } = require('../db/pgModel');

const CHECK_IN_TYPES = ['skincare', 'haircare'];
const PERCEIVED_LEVELS = ['', 'low', 'mild', 'moderate', 'high'];

const Model = createPgModel('DailyCheckIn', {"uniqueFields":[["userId","checkInType","dateKey"]],"hiddenFields":[]});

module.exports = Model;
module.exports.CHECK_IN_TYPES = CHECK_IN_TYPES;
module.exports.PERCEIVED_LEVELS = PERCEIVED_LEVELS;
