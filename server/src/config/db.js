const mongoose = require('mongoose');

/**
 * Establish a connection to MongoDB using Mongoose.
 * Throws an error if MONGODB_URI is missing or the connection fails.
 *
 * @param {string} [uri] - Optional MongoDB connection string override (useful for isolated tests)
 * @returns {Promise<typeof mongoose>}
 */
const connectDB = async (uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/devtrack') => {
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
    if (process.env.NODE_ENV !== 'test') {
      console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    }
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

/**
 * Gracefully close the active Mongoose connection.
 */
const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

module.exports = { connectDB, disconnectDB };
