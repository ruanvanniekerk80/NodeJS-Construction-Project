/**
 * SiteFlow Connect - Part A
 * Client model.
 *
 * =====================================================================
 * PART B REFERENCE - READ THIS FIRST
 * =====================================================================
 * This is the foundational record of the entire system. Every Project,
 * Task, Attendance Log, and Equipment Booking in Part B hangs off a Client.
 *
 * To reference a client from a Part B schema, use:
 *
 *   clientId: {
 *     type: mongoose.Schema.Types.ObjectId,
 *     ref: 'Client',
 *     required: true
 *   }
 *
 * The model name registered below is exactly 'Client' (capital C, singular).
 * Mongoose will store the documents in a collection called 'clients'.
 *
 * To load a client and its related data together, use .populate('clientId').
 * =====================================================================
 */

const mongoose = require('mongoose');

/**
 * Client schema definition.
 * Field requirements are taken directly from the Part A specification,
 * Section 9 - Data Model.
 */
const clientSchema = new mongoose.Schema(
  {
    // Name of the client company. Primary display field on the dashboard.
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true, // strips accidental leading/trailing spaces from form input
    },

    // Primary point of contact at the client company.
    contactPerson: {
      type: String,
      required: [true, 'Contact person is required'],
      trim: true,
    },

    // Contact email. Unique per client to prevent duplicate records.
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true, // normalises so Info@x.com and info@x.com are treated as one
      // Basic format check. Deliberately permissive - the goal is to catch
      // typos, not to fully validate every legal email address.
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },

    // Contact phone number. Stored as a String, never a Number, because
    // phone numbers contain '+', spaces, and meaningful leading zeros.
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },

    // Site or business address. Optional per the specification.
    physicalAddress: {
      type: String,
      trim: true,
      default: '',
    },

    /**
     * Historical site notes.
     *
     * An ARRAY of strings, not a single field. Requirement FR-10 states notes
     * must APPEND to history and never overwrite prior entries.
     *
     * Controllers must therefore use $push (or Array.prototype.push on a
     * loaded document) when adding a note. Never assign directly with
     * client.siteNotes = [...] on update, as that discards history.
     */
    siteNotes: {
      type: [String],
      default: [],
    },
  },
  {
    /**
     * timestamps: true tells Mongoose to automatically manage two fields:
     *   createdAt - set once when the document is first saved
     *   updatedAt - refreshed on every save
     * This satisfies the createdAt / updatedAt requirements in the spec
     * without any manual date handling.
     */
    timestamps: true,
  }
);

/**
 * Register and export the model.
 *
 * The `mongoose.models.Client ||` guard prevents an
 * "OverwriteModelError: Cannot overwrite `Client` model once compiled".
 * This happens on Vercel, where a warm serverless function may re-run this
 * file while the model is already registered from a previous invocation.
 */
module.exports = mongoose.models.Client || mongoose.model('Client', clientSchema);