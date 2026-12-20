const { createPgModel } = require('../db/pgModel');

const HAIR_PLAN_COMPLEXITIES = ['minimal', 'balanced'];
const HAIR_PLAN_STATUSES = ['draft', 'saved'];
const HAIR_ACTIVITY_LEVELS = ['', 'low', 'moderate', 'high'];
const TASK06_HAIR_CONTRACT_VERSION = 'haircare-plan-to-routine-v1';

const Model = createPgModel('HaircarePlan', {"uniqueFields":["userId"],"hiddenFields":[]});

module.exports = Model;
module.exports.HAIR_PLAN_COMPLEXITIES = HAIR_PLAN_COMPLEXITIES;
module.exports.HAIR_PLAN_STATUSES = HAIR_PLAN_STATUSES;
module.exports.HAIR_ACTIVITY_LEVELS = HAIR_ACTIVITY_LEVELS;
module.exports.TASK06_HAIR_CONTRACT_VERSION = TASK06_HAIR_CONTRACT_VERSION;
