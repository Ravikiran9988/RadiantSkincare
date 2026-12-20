const { createPgModel } = require('../db/pgModel');

const LOG_STATUSES = ['completed', 'skipped'];

const Model = createPgModel('RoutineLog', {"uniqueFields":[["userId","stepId","dateKey"]],"hiddenFields":[]});

module.exports = Model;
module.exports.LOG_STATUSES = LOG_STATUSES;
