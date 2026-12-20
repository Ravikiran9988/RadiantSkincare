const { createPgModel } = require('../db/pgModel');

const PLAN_COMPLEXITIES = ['minimal', 'balanced'];
const PLAN_STATUSES = ['draft', 'saved'];
const TASK06_CONTRACT_VERSION = 'skincare-plan-to-routine-v1';

const Model = createPgModel('SkincarePlan', {"uniqueFields":["userId"],"hiddenFields":[]});

module.exports = Model;
module.exports.PLAN_COMPLEXITIES = PLAN_COMPLEXITIES;
module.exports.PLAN_STATUSES = PLAN_STATUSES;
module.exports.TASK06_CONTRACT_VERSION = TASK06_CONTRACT_VERSION;
