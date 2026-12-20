const { createPgModel } = require('../db/pgModel');

const GOAL_CATEGORIES = ['skincare', 'haircare', 'custom'];
const GOAL_STATUSES = ['active', 'paused', 'completed', 'archived'];

const Model = createPgModel('PersonalGoal', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
module.exports.GOAL_CATEGORIES = GOAL_CATEGORIES;
module.exports.GOAL_STATUSES = GOAL_STATUSES;
