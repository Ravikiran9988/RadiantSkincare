const mongoose = require('mongoose');
const logger = require('../utils/logger');

let listenersAttached = false;

function isDbReady() {
  return mongoose.connection.readyState === 1;
}

const connectDB = async (uriOverride = null) => {
  const uri = uriOverride || (process.env.MONGO_URI || '').trim();
  if (!uri) {
    throw new Error('MONGO_URI environment variable is required');
  }

  if (!listenersAttached) {
    listenersAttached = true;
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error', { message: err.message });
    });
    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });
  }

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  logger.info('MongoDB connected', { host: conn.connection.host });
  return conn;
};

module.exports = connectDB;
module.exports.isDbReady = isDbReady;
