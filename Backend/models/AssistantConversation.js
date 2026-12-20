const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('AssistantConversation', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
