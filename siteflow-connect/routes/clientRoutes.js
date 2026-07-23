/**
 * SiteFlow Connect - Part A
 * Client routes.
 *
 * All routes here are mounted under the /clients prefix in index.js,
 * so router.get('/') becomes GET /clients.
 *
 * Maps to the API contract in specification Section 10.2.
 *
 * =====================================================================
 * ROUTE ORDER MATTERS - READ BEFORE ADDING ROUTES
 * =====================================================================
 * Express matches routes top to bottom and stops at the first hit.
 * A literal path like /new MUST be declared before the /:id wildcard,
 * or Express will treat "new" as an id value and try to look up a
 * client whose _id is the string "new".
 * =====================================================================
 *
 * =====================================================================
 * PART B REFERENCE
 * =====================================================================
 * Note router.use(requireAuth) below. Applying the guard once at the top
 * protects every route in the file, so a new route cannot be added
 * unprotected by accident. Use the same pattern for your route files.
 * =====================================================================
 */

const express = require('express');
const router = express.Router();

const clientController = require('../controllers/clientController');
const { requireAuth } = require('../middleware/auth');

/* ------------------------------------------------------------------
 * Authentication guard
 *
 * FR-04: client routes are inaccessible without a valid token.
 * Applied to EVERY route in this file. Unauthenticated visitors are
 * redirected to the login page.
 * ------------------------------------------------------------------ */
router.use(requireAuth);

/* ------------------------------------------------------------------
 * Collection routes
 * ------------------------------------------------------------------ */

// GET /clients - the Client Directory Hub, lists all clients (FR-05)
router.get('/', clientController.getAllClients);

// GET /clients/new - blank creation form
// MUST stay above the /:id route below. See the note at the top of this file.
router.get('/new', clientController.getNewClientForm);

// POST /clients - create a new client (FR-06, FR-11)
router.post('/', clientController.createClient);

/* ------------------------------------------------------------------
 * Single-record routes
 * ------------------------------------------------------------------ */

// GET /clients/:id - view one client's full profile (FR-07)
router.get('/:id', clientController.getClientById);

// GET /clients/:id/edit - edit form, pre-filled with current values
router.get('/:id/edit', clientController.getEditClientForm);

/**
 * POST /clients/:id/update - save changes to a client (FR-08)
 *
 * The spec lists this as PUT /clients/:id. HTML forms can only send GET
 * and POST natively, so this is implemented as a POST to a distinct URL.
 * A method-override package could restore the true PUT verb, but that adds
 * a dependency for no functional gain in a server-rendered app.
 */
router.post('/:id/update', clientController.updateClient);

// POST /clients/:id/notes - append a site note, never overwriting (FR-10)
router.post('/:id/notes', clientController.addSiteNote);

/**
 * POST /clients/:id/delete - permanently remove a client (FR-09)
 *
 * POST rather than GET for the same reason as logout: a GET delete could
 * be triggered by any page embedding the URL, wiping a record without
 * the user's intent.
 */
router.post('/:id/delete', clientController.deleteClient);

module.exports = router;