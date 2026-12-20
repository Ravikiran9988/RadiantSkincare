const { createPgModel } = require('../db/pgModel');

const USER_ROLES = ['user', 'admin', 'super_admin'];
const FOCUS_AREAS = ['skincare', 'haircare', 'ingredients', 'routines'];
const ROUTINE_COMPLEXITY = ['minimal', 'balanced', 'detailed'];
const FRAGRANCE_PREFERENCES = ['no_preference', 'fragrance_free'];
const BUDGET_RANGES = ['any', 'budget', 'mid_range', 'premium'];
const CLIMATE_PREFERENCES = ['', 'humid', 'dry', 'sunny', 'cold', 'mild'];

const Model = createPgModel('User1', {"uniqueFields":["email"],"hiddenFields":["password"]});

module.exports = Model;
module.exports.USER_ROLES = USER_ROLES;
module.exports.FOCUS_AREAS = FOCUS_AREAS;
module.exports.ROUTINE_COMPLEXITY = ROUTINE_COMPLEXITY;
module.exports.FRAGRANCE_PREFERENCES = FRAGRANCE_PREFERENCES;
module.exports.BUDGET_RANGES = BUDGET_RANGES;
module.exports.CLIMATE_PREFERENCES = CLIMATE_PREFERENCES;
