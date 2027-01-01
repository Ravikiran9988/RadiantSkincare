/**
 * @deprecated Legacy unused model retained only for backward schema compatibility.
 * Zero active routes import this module; personal dashboard state lives in
 * canonical PostgreSQL models (User1, SkinAssessment, HairProfile, TrackedRoutine, etc.).
 */
const { createPgModel } = require('../db/pgModel');

const Model = createPgModel('DashboardData', {"uniqueFields":[],"hiddenFields":[]});

module.exports = Model;
