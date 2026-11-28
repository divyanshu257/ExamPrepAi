const mongoose = require('mongoose');

let demoMode = false;

/**
 * Connect to MongoDB database.
 * If connection fails, automatically switches to Demo Mode
 * allowing the application to function with mock data.
 */
const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/examprepai';

  try {
    // Attempt MongoDB connection with 3000ms timeout for responsive fallback
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000
    });

    demoMode = false;
    global.isDemoMode = false;

    // Handle connection lifecycle events smoothly
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ [Database Notice] MongoDB disconnected. Flipping to Demo Mode.');
      demoMode = true;
      global.isDemoMode = true;
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ [Database Notice] MongoDB reconnected. Live Mode resumed.');
      demoMode = false;
      global.isDemoMode = false;
    });

    mongoose.connection.on('error', (err) => {
      console.warn('⚠️ [Database Error]:', err.message);
      demoMode = true;
      global.isDemoMode = true;
    });

    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    demoMode = true;
    global.isDemoMode = true;

    console.warn('\n======================================================');
    console.warn('⚠️  [Database Notice] MongoDB connection failed:');
    console.warn(`    ${error.message}`);
    console.warn('⚡ ACTIVATING DEMO MODE AUTOMATICALLY');
    console.warn('    The application will run with in-memory sample data.');
    console.warn('    To connect MongoDB, ensure mongod is running on:');
    console.warn(`    ${uri}`);
    console.warn('======================================================\n');

    return null;
  }
};

/**
 * Getter helper for demoMode status
 */
const getIsDemoMode = () => {
  // Demo Mode whenever there is no live connection, so /api/status matches
  // what the controllers actually do (they also fall back when readyState !== 1).
  if (mongoose.connection.readyState !== 1) return true;
  return global.isDemoMode !== undefined ? global.isDemoMode : demoMode;
};

module.exports = {
  connectDB,
  get isDemoMode() {
    return getIsDemoMode();
  },
  getIsDemoMode
};
