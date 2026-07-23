/**
 * SiteFlow Connect - Part A
 * User model (authentication).
 *
 * Represents a company staff member who can log into the system.
 * Part A implements a single-role model: any authenticated user has full
 * CRUD access to clients. Role-based access control (Admin vs Site Manager)
 * is listed as a future enhancement in the specification, Section 19.
 *
 * SECURITY NOTE:
 * The plaintext password is NEVER stored. It is hashed with bcrypt by the
 * pre-save hook at the bottom of this file, before the document is written.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Number of bcrypt salt rounds. The specification requires a minimum of 10.
// Higher values are slower to compute, which is deliberate - it makes
// brute-force attacks on a stolen hash far more expensive.
const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    // Email doubles as the unique login identifier.
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true, // ensures login is not case-sensitive
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },

    /**
     * The bcrypt hash of the user's password.
     *
     * Named passwordHash rather than password so that no part of the codebase
     * can mistake it for a plaintext value.
     *
     * select: false means this field is EXCLUDED from query results by default.
     * A stray res.json(user) therefore cannot leak the hash. To read it
     * deliberately - which the login controller must do - use:
     *
     *   User.findOne({ email }).select('+passwordHash')
     */
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
  },
  {
    // Automatically manages createdAt and updatedAt.
    timestamps: true,
  }
);

/**
 * Pre-save hook - hashes the password before the document is written.
 *
 * Runs automatically on every .save(). The isModified check means the hash
 * is only recomputed when the password actually changes; without it, saving
 * a user for any other reason would re-hash the already-hashed value and
 * permanently lock the account out.
 *
 * IMPORTANT - Mongoose 8 hook style:
 * This is an ASYNC function, so Mongoose does NOT pass a `next` callback.
 * Returning from the function signals success; throwing signals failure.
 * Calling next() here would crash with "next is not a function".
 * Use either the async style OR a plain function with next() - never both.
 *
 * NOTE: this is a regular function expression, not an arrow function,
 * because `this` must refer to the document being saved.
 */
userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) {
    return;
  }

  // At this point passwordHash still holds the PLAINTEXT password,
  // assigned by the register controller. We overwrite it with the hash.
  // If bcrypt throws, the error propagates to the caller automatically
  // and the document is not saved.
  this.passwordHash = await bcrypt.hash(this.passwordHash, SALT_ROUNDS);
});

/**
 * Instance method - verifies a login attempt against the stored hash.
 *
 * bcrypt.compare re-hashes the candidate password using the salt embedded
 * in the stored hash, then compares the two in constant time. Never compare
 * password strings directly with ===.
 *
 * Usage in the login controller:
 *   const isMatch = await user.comparePassword(req.body.password);
 *
 * @param {string} candidatePassword - the plaintext password from the login form
 * @returns {Promise<boolean>} true if the password is correct
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

/**
 * Register and export the model.
 * The mongoose.models guard prevents an OverwriteModelError when a warm
 * Vercel serverless function re-runs this file - same reason as Client.js.
 */
module.exports = mongoose.models.User || mongoose.model('User', userSchema);