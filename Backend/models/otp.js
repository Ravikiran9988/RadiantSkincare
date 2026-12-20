const { createPgModel } = require('../db/pgModel');

const OTP_PURPOSES = ['email_verify', 'password_reset', 'email_change'];

const Model = createPgModel('Otp', {"uniqueFields":[["email","purpose"]],"hiddenFields":[]});

module.exports = Model;
module.exports.OTP_PURPOSES = OTP_PURPOSES;
