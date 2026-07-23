/**
 * SiteFlow Connect - Part A
 * Authentication routes.
 *
 * All routes in this file are mounted under the /auth prefix in index.js,
 * so router.get('/login') becomes GET /auth/login.
 *
 * These routes are intentionally PUBLIC - the requireAuth guard is not
 * applied here, because a user who cannot log in obviously cannot be
 * authenticated yet. The one exception is logout, which is harmless to
 * call while signed out.
 *
 * Maps to the API contract in specification Section 10.1.
 *
 * PART B: mirror this pattern for your own route files - define the
 * endpoints here, keep the logic in a matching controller.
 */

const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

/* ------------------------------------------------------------------
 * Registration
 * ------------------------------------------------------------------ */

// GET /auth/register - display the registration form
router.get('/register', authController.getRegister);

// POST /auth/register - create the account (FR-01, FR-02)
router.post('/register', authController.postRegister);

/* ------------------------------------------------------------------
 * Login
 * ------------------------------------------------------------------ */

// GET /auth/login - display the login form
router.get('/login', authController.getLogin);

// POST /auth/login - verify credentials and issue the JWT cookie (FR-03)
router.post('/login', authController.postLogin);

/* ------------------------------------------------------------------
 * Logout
 * ------------------------------------------------------------------ */

/**
 * POST /auth/logout - clear the JWT cookie (FR-12)
 *
 * Deliberately POST rather than GET. A GET logout can be triggered by any
 * page simply embedding <img src="/auth/logout">, which would sign the user
 * out without their intent. The logout control in the UI is therefore a
 * small form with a submit button, not a plain link.
 */
router.post('/logout', authController.postLogout);

module.exports = router;