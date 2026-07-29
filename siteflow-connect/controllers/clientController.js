/**
 * SiteFlow Connect - Part A
 * Client controller.
 *
 * Handles all CRUD operations for client records, plus the appending of
 * site notes.
 *
 * Covers requirements FR-05 through FR-11 from the specification.
 *
 * =====================================================================
 * SHARED NAMING CONVENTION - IMPORTANT
 * =====================================================================
 * The client views (form.ejs, detail.ejs) read their data from a variable
 * named `clientData`. Every render call in this file passes `clientData`
 * to match. Agreed with Ruan for Part B consistency - do NOT rename it to
 * `client`, or the views will throw "clientData is not defined".
 * =====================================================================
 *
 * PART B REFERENCE
 * Every function here assumes requireAuth has already run, so req.user
 * is guaranteed to exist. Mirror that assumption in your own controllers.
 */

const mongoose = require('mongoose');
const Client = require('../models/Client');

/**
 * GET /clients
 * The Client Directory Hub - lists every client.
 *
 * FR-05: display all clients, fetched live from MongoDB.
 */
exports.getAllClients = async (req, res, next) => {
  try {
    // .sort() puts the most recently added clients at the top.
    // .lean() returns plain JavaScript objects instead of full Mongoose
    // documents - noticeably faster when we only need to read and display.
    const clients = await Client.find().sort({ createdAt: -1 }).lean();

    res.render('clients/index', {
      title: 'Client Directory',
      clients,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /clients/new
 * Renders the blank "create client" form.
 *
 * IMPORTANT: this route must be registered BEFORE /clients/:id in the
 * router. Otherwise Express matches "new" as an :id value and tries to
 * look up a client with the ID "new".
 */
exports.getNewClientForm = (req, res) => {
  res.render('clients/form', {
    title: 'New Client',
    error: null,
    // An empty object so the shared form template renders blank fields.
    clientData: {},
    // Tells the template whether to POST (create) or PUT (update).
    isEdit: false,
  });
};

/**
 * POST /clients
 * Creates a new client record.
 *
 * FR-06: create a new client
 * FR-11: validate required fields before creating
 */
exports.createClient = async (req, res, next) => {
  const { companyName, contactPerson, email, phone, physicalAddress, siteNotes } =
    req.body;

  try {
    // Server-side validation. Never trust the browser's required attribute.
    const validationError = validateClientInput(req.body);

    if (validationError) {
      return res.status(400).render('clients/form', {
        title: 'New Client',
        error: validationError,
        clientData: req.body, // re-fill the form so nothing is retyped
        isEdit: false,
      });
    }

    // Guard against a duplicate email before hitting the unique index,
    // so we can show the friendly 409 message from spec Section 12.
    const existing = await Client.findOne({ email: email.toLowerCase().trim() });

    if (existing) {
      return res.status(409).render('clients/form', {
        title: 'New Client',
        error: 'A client with this email address already exists.',
        clientData: req.body,
        isEdit: false,
      });
    }

    await Client.create({
      companyName: companyName.trim(),
      contactPerson: contactPerson.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      physicalAddress: physicalAddress ? physicalAddress.trim() : '',
      // An initial note is optional. If supplied it becomes the first
      // entry in the siteNotes array rather than a standalone field.
      siteNotes: siteNotes && siteNotes.trim() ? [siteNotes.trim()] : [],
    });

    res.redirect('/clients');
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0].message;
      return res.status(400).render('clients/form', {
        title: 'New Client',
        error: firstMessage,
        clientData: req.body,
        isEdit: false,
      });
    }
    next(error);
  }
};

/**
 * GET /clients/:id
 * Displays a single client profile, including full site-note history.
 *
 * FR-07: view a single client's full profile
 */
exports.getClientById = async (req, res, next) => {
  try {
    // Reject malformed IDs before querying. Without this check, a URL like
    // /clients/banana throws a CastError and returns a 500 instead of a 404.
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('clients/not-found', {
        title: 'Client Not Found',
      });
    }

    const client = await Client.findById(req.params.id).lean();

    if (!client) {
      return res.status(404).render('clients/not-found', {
        title: 'Client Not Found',
      });
    }

    res.render('clients/detail', {
      title: client.companyName,
      clientData: client,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /clients/:id/edit
 * Renders the edit form pre-filled with the client's current details.
 */
exports.getEditClientForm = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('clients/not-found', {
        title: 'Client Not Found',
      });
    }

    const client = await Client.findById(req.params.id).lean();

    if (!client) {
      return res.status(404).render('clients/not-found', {
        title: 'Client Not Found',
      });
    }

    res.render('clients/form', {
      title: 'Edit Client',
      error: null,
      clientData: client,
      isEdit: true,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /clients/:id/update
 * Updates an existing client record.
 *
 * FR-08: update an existing client
 *
 * CRITICAL - FR-10:
 * siteNotes is deliberately NOT included in the update payload. Notes are
 * append-only and are added through addSiteNote below. Including the field
 * here would let an edit silently wipe the entire history.
 */
exports.updateClient = async (req, res, next) => {
  const { companyName, contactPerson, email, phone, physicalAddress } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('clients/not-found', {
        title: 'Client Not Found',
      });
    }

    const validationError = validateClientInput(req.body);

    if (validationError) {
      return res.status(400).render('clients/form', {
        title: 'Edit Client',
        error: validationError,
        // Merge the submitted values with the id so the form can post back
        // to the correct URL after a failed attempt.
        clientData: { ...req.body, _id: req.params.id },
        isEdit: true,
      });
    }

    // Check no OTHER client already owns this email address.
    // $ne excludes the current record from the duplicate check.
    const duplicate = await Client.findOne({
      email: email.toLowerCase().trim(),
      _id: { $ne: req.params.id },
    });

    if (duplicate) {
      return res.status(409).render('clients/form', {
        title: 'Edit Client',
        error: 'Another client already uses this email address.',
        clientData: { ...req.body, _id: req.params.id },
        isEdit: true,
      });
    }

    const updated = await Client.findByIdAndUpdate(
      req.params.id,
      {
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        email: email.toLowerCase().trim(),
        phone: phone.trim(),
        physicalAddress: physicalAddress ? physicalAddress.trim() : '',
      },
      {
        // Return the updated document rather than the pre-update one.
        returnDocument: 'after',
        // Re-run schema validators on the update. Without this flag,
        // Mongoose skips validation entirely on findByIdAndUpdate.
        runValidators: true,
      }
    );

    if (!updated) {
      return res.status(404).render('clients/not-found', {
        title: 'Client Not Found',
      });
    }

    res.redirect(`/clients/${req.params.id}`);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0].message;
      return res.status(400).render('clients/form', {
        title: 'Edit Client',
        error: firstMessage,
        clientData: { ...req.body, _id: req.params.id },
        isEdit: true,
      });
    }
    next(error);
  }
};

/**
 * POST /clients/:id/notes
 * Appends a new site note to the client's history.
 *
 * FR-10: notes must append, never overwrite.
 *
 * $push adds to the end of the siteNotes array without touching the
 * existing entries. Assigning the array directly would replace it.
 */
exports.addSiteNote = async (req, res, next) => {
  const { note } = req.body;

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('clients/not-found', {
        title: 'Client Not Found',
      });
    }

    // Ignore empty submissions rather than storing blank notes.
    if (!note || !note.trim()) {
      return res.redirect(`/clients/${req.params.id}`);
    }

    await Client.findByIdAndUpdate(req.params.id, {
      $push: { siteNotes: note.trim() },
    });

    res.redirect(`/clients/${req.params.id}`);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /clients/:id/delete
 * Permanently removes a client record.
 *
 * FR-09: delete a client record.
 *
 * Deliberately POST rather than GET or DELETE:
 *  - GET would let any page trigger a deletion by embedding the URL
 *  - HTML forms cannot natively send DELETE without extra middleware
 *
 * PART B NOTE: once Projects exist, deleting a client will orphan every
 * project that references it. A cascade delete or a guard preventing
 * deletion of clients with active projects will be needed then.
 */
exports.deleteClient = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).render('clients/not-found', {
        title: 'Client Not Found',
      });
    }

    await Client.findByIdAndDelete(req.params.id);

    res.redirect('/clients');
  } catch (error) {
    next(error);
  }
};

/**
 * Shared validation helper for create and update.
 *
 * Kept in one place so both paths enforce identical rules - if the
 * requirements change, there is only one function to edit.
 *
 * @param {object} body - the submitted req.body
 * @returns {string|null} an error message, or null if the input is valid
 */
function validateClientInput(body) {
  const { companyName, contactPerson, email, phone } = body;

  if (!companyName || !companyName.trim()) {
    return 'Company name is required.';
  }

  if (!contactPerson || !contactPerson.trim()) {
    return 'Contact person is required.';
  }

  if (!email || !email.trim()) {
    return 'Email address is required.';
  }

  // Same permissive pattern used in the schema - catches typos, not edge cases.
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return 'Please provide a valid email address.';
  }

  if (!phone || !phone.trim()) {
    return 'Phone number is required.';
  }

  return null;
}