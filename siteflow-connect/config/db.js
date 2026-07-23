/**
 * SiteFlow Connect - Part A
 * MongoDB connection handler.
 *
 * IMPORTANT FOR PART B:
 * This module uses a CACHED connection pattern. Do not replace it with a
 * plain mongoose.connect() call.
 *
 * Why: the app deploys to Vercel, which runs Express as serverless functions.
 * Each incoming request can spin up a fresh function instance. Without caching,
 * every request would open a brand new database connection and the free-tier
 * Atlas connection limit (500) would be exhausted within minutes.
 *
 * The cache is stored on the Node global object because module-level variables
 * are not guaranteed to survive between serverless invocations, but the global
 * object often is.
 */

const mongoose = require('mongoose');

// Read the connection string from the environment. Never hardcode it.
const MONGO_URI = process.env.MONGO_URI;

// Fail loudly and immediately if the variable is missing, rather than
// producing a confusing timeout error later.
if (!MONGO_URI) {
  throw new Error('MONGO_URI is not defined. Check your .env file.');
}

/**
 * The cache object holds two things:
 *  - conn:    the established connection, once ready
 *  - promise: the in-flight connection attempt, so simultaneous requests
 *             all wait on the SAME attempt instead of each starting their own
 */
let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

/**
 * Connects to MongoDB, reusing an existing connection where possible.
 * @returns {Promise<mongoose.Mongoose>} the active mongoose instance
 */
async function connectDB() {
  // Case 1: already connected - hand back the existing connection.
  if (cached.conn) {
    return cached.conn;
  }

  // Case 2: a connection attempt is already running - reuse that promise.
  if (!cached.promise) {
    const options = {
      // Disables Mongoose's query buffering. Without this, queries issued
      // before the connection is ready sit in a queue and eventually time out
      // with an unhelpful error. We would rather fail fast.
      bufferCommands: false,
    };

    cached.promise = mongoose
      .connect(MONGO_URI, options)
      .then((mongooseInstance) => {
        console.log('MongoDB connected successfully');
        return mongooseInstance;
      });
  }

  try {
    // Wait for the connection attempt (whether ours or one already running).
    cached.conn = await cached.promise;
  } catch (error) {
    // Clear the failed promise so the NEXT request retries cleanly
    // instead of permanently re-awaiting a rejected promise.
    cached.promise = null;
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }

  return cached.conn;
}

module.exports = connectDB;