const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('UserSubmission', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
