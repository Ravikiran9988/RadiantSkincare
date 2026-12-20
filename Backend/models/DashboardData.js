const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('DashboardData', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
