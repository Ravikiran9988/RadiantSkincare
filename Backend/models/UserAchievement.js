const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('UserAchievement', {"uniqueFields":[["userId","achievementId"]],"hiddenFields":[]});

module.exports = Model;
