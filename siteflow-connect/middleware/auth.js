/**
 * SiteFlow Connect - Part A
 * Authentication middleware (JWT).
 *
 * =====================================================================
 * PART B REFERENCE
 * =====================================================================
 * Protect any of your routes by inserting requireAuth as the second
 * argument, before your controller:
 *
 *   const { requireAuth } = require('../middleware/auth');
 *   router.get('/projects', requireAuth, projectController.getAllProjects);
 *
 * Once it passes, your controller can read the logged-in user from:
 *   req.user.id     - the user's MongoDB _id as a string
 *   req.user.email  - the user's email
 * =====================================================================
 *
 * WHY JWT AND NOT SESSIONS:
 * The app deploys to Vercel as serverless functions, which do not keep
 * memory between requests. An in-memory session store would lose every
 * session the moment a function instance is recycled. A JWT carries its
 * own proof of authenticity, so the server needs to remember nothing.
 *
 * The token is stored in an httpOnly cookie rather than localStorage, so
 * client-side JavaScript cannot read it. This blocks a cross-site scripting
 * attack from stealing the token.
 */

const jwt = require('jsonwebtoken');

// The signing secret. Loaded from .env - never hardcoded, never committed.
const JWT_SECRET = process.env.JWT_SECRET;

// Fail loudly at startup rather than silently issuing unsigned tokens.
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is not defined. Check your .env file.');
}

// How long a login lasts before the user must sign in again.
const TOKEN_EXPIRY = '7d';

// The cookie name the token is stored under. Used by both the auth
// controller (when setting and clearing it) and this middleware (when reading it).
const COOKIE_NAME = 'siteflow_token';

/**
 * Creates a signed JWT for a given user.
 *
 * The payload deliberately contains ONLY the id and email. A JWT payload is
 * base64-encoded, not encrypted - anyone holding the token can read it.
 * Never place a password hash or any sensitive field in here.
 *
 * @param {object} user - a Mongoose User document
 * @returns {string} the signed token
 */
function generateToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
}

/**
 * Returns the cookie options used when setting the auth cookie.
 * Kept here so the login and logout controllers cannot drift apart -
 * a cookie can only be cleared if the options match how it was set.
 *
 * @returns {object} cookie configuration
 */
function getCookieOptions() {
  return {
    // Blocks client-side JavaScript from reading the cookie (XSS protection).
    httpOnly: true,

    // Only send the cookie over HTTPS in production. Disabled locally
    // because localhost runs over plain HTTP.
    secure: process.env.NODE_ENV === 'production',

    // Blocks the browser from sending this cookie on cross-site requests,
    // which mitigates cross-site request forgery (CSRF).
    sameSite: 'strict',

    // Cookie lifetime in milliseconds. Matches TOKEN_EXPIRY (7 days) so the
    // cookie and the token it carries expire together.
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

/**
 * Route guard - blocks unauthenticated requests.
 *
 * Satisfies requirement FR-04: client routes are inaccessible without a
 * valid token.
 *
 * On success it attaches req.user and calls next().
 * On failure it redirects to the login page.
 */
function requireAuth(req, res, next) {
  // cookie-parser (registered in index.js) populates req.cookies.
  const token = req.cookies[COOKIE_NAME];

  // No token at all - the user has never logged in, or has logged out.
  if (!token) {
    return res.redirect('/auth/login');
  }

  try {
    // Verifies the signature AND the expiry date. Throws if either fails.
    const decoded = jwt.verify(token, JWT_SECRET);

    // Make the user available to every downstream controller.
    req.user = {
      id: decoded.id,
      email: decoded.email,
    };

    next();
  } catch (error) {
    // The token is expired, malformed, or was signed with a different secret.
    // Clear the bad cookie so the browser stops sending it on every request.
    res.clearCookie(COOKIE_NAME, getCookieOptions());
    return res.redirect('/auth/login');
  }
}

/**
 * Soft authentication check - never blocks a request.
 *
 * Used on public pages so the layout can show "Log out" to a signed-in
 * visitor and "Log in" to everyone else, without forcing a redirect.
 *
 * Sets res.locals.currentUser, which EJS templates can read directly.
 */
function attachUser(req, res, next) {
  const token = req.cookies[COOKIE_NAME];

  // Default to null so templates can safely check `if (currentUser)`.
  res.locals.currentUser = null;

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      res.locals.currentUser = { id: decoded.id, email: decoded.email };
      req.user = res.locals.currentUser;
    } catch (error) {
      // Invalid token on a public page is not an error worth stopping for.
      // Leave currentUser as null and carry on.
    }
  }

  next();
}

module.exports = {
  requireAuth,
  attachUser,
  generateToken,
  getCookieOptions,
  COOKIE_NAME,
};