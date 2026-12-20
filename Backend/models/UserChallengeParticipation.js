const { createPgModel } = require('../db/pgModel');

const PARTICIPATION_STATUSES = ['active', 'paused', 'completed', 'left'];

const Model = createPgModel('UserChallengeParticipation', {"uniqueFields":[["userId","challengeId"]],"hiddenFields":[]});

module.exports = Model;
module.exports.PARTICIPATION_STATUSES = PARTICIPATION_STATUSES;
