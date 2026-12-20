const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('ChallengeDefinition', {"uniqueFields":["challengeId"],"hiddenFields":[]});

module.exports = Model;
