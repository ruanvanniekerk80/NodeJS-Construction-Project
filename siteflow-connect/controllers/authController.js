/**
 * SiteFlow Connect - Part A
 * Authentication controller.
 *
 * Handles the three authentication flows:
 *   - register: create a new staff account
 *   - login:    verify credentials and issue a JWT cookie
 *   - logout:   clear the JWT cookie
 *
 * Covers requirements FR-01, FR-02, FR-03 and FR-12 from the specification.
 *
 * NOTE ON RESPONSES:
 * These controllers render EJS pages rather than returning JSON, because
 * Part A is server-rendered. Error messages are passed into the template
 * as an `error` variable, which the form displays above the fields.
 */

const User = require('../models/User');
const {
  generateToken,
  getCookieOptions,
  COOKIE_NAME,
} = require('../middleware/auth');

/**
 * GET /auth/register
 * Renders the registration form.
 */
exports.getRegister = (req, res) => {
  res.render('auth/register', {
    title: 'Create Account',
    error: null,
    // Passed back so the form can be re-filled if submission fails.
    formData: {},
  });
};

/**
 * POST /auth/register
 * Creates a new user account.
 *
 * FR-01: unique email and password required
 * FR-02: password hashed with bcrypt (handled by the User pre-save hook)
 */
exports.postRegister = async (req, res, next) => {
  const { email, password, confirmPassword } = req.body;

  try {
    /* --- Server-side validation ---------------------------------------
     * Never rely on the browser's `required` attribute alone. It is
     * trivially bypassed by anyone posting directly to this endpoint.
     * ------------------------------------------------------------------ */

    if (!email || !password) {
      return res.status(400).render('auth/register', {
        title: 'Create Account',
        error: 'Email and password are both required.',
        formData: { email },
      });
    }

    if (password.length < 8) {
      return res.status(400).render('auth/register', {
        title: 'Create Account',
        error: 'Password must be at least 8 characters long.',
        formData: { email },
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).render('auth/register', {
        title: 'Create Account',
        error: 'Passwords do not match.',
        formData: { email },
      });
    }

    /* --- Duplicate check ----------------------------------------------
     * The schema's unique index also enforces this at database level, but
     * checking here lets us return the friendly 409 message the spec
     * defines in Section 12, rather than a raw MongoDB duplicate-key error.
     * ------------------------------------------------------------------ */

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(409).render('auth/register', {
        title: 'Create Account',
        error: 'An account with this email already exists.',
        formData: { email },
      });
    }

    /* --- Create the user -----------------------------------------------
     * The PLAINTEXT password is assigned to passwordHash here. This looks
     * wrong at a glance, but the pre-save hook in models/User.js intercepts
     * the save and replaces it with the bcrypt hash before it is written.
     * Hashing therefore cannot be accidentally skipped.
     * ------------------------------------------------------------------ */

    const user = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash: password,
    });

    // Log the new user straight in - no need to make them type it all again.
    const token = generateToken(user);
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.redirect('/clients');
  } catch (error) {
    // Mongoose validation failures (bad email format, etc.) land here.
    if (error.name === 'ValidationError') {
      const firstMessage = Object.values(error.errors)[0].message;
      return res.status(400).render('auth/register', {
        title: 'Create Account',
        error: firstMessage,
        formData: { email },
      });
    }

    // Anything unexpected goes to the global error handler in index.js.
    return next(error);
  }
};

/**
 * GET /auth/login
 * Renders the login form.
 */
exports.getLogin = (req, res) => {
  res.render('auth/login', {
    title: 'Sign In',
    error: null,
    formData: {},
  });
};

/**
 * POST /auth/login
 * Verifies credentials and issues a JWT cookie.
 *
 * FR-03: successful login returns a valid token
 */
exports.postLogin = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).render('auth/login', {
        title: 'Sign In',
        error: 'Email and password are both required.',
        formData: { email },
      });
    }

    /* --- Load the user WITH the hash ------------------------------------
     * passwordHash is `select: false` in the schema, so it is normally
     * excluded from results. .select('+passwordHash') opts it back in for
     * this one query, which is the only place it is ever needed.
     * -------------------------------------------------------------------- */

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+passwordHash'
    );

    /* --- Deliberately vague error message --------------------------------
     * The same message is returned whether the email does not exist or the
     * password is wrong. Distinguishing the two would let an attacker
     * enumerate which email addresses have accounts on the system.
     * ---------------------------------------------------------------------- */

    const invalidMessage = 'Invalid email or password.';

    if (!user) {
      return res.status(401).render('auth/login', {
        title: 'Sign In',
        error: invalidMessage,
        formData: { email },
      });
    }

    // comparePassword is the instance method defined on the User schema.
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).render('auth/login', {
        title: 'Sign In',
        error: invalidMessage,
        formData: { email },
      });
    }

    // Credentials verified - issue the token as an httpOnly cookie.
    const token = generateToken(user);
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.redirect('/clients');
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /auth/logout
 * Clears the authentication cookie.
 *
 * FR-12: logout invalidates the user's session.
 *
 * HONEST LIMITATION - worth knowing:
 * A JWT is stateless and remains cryptographically valid until it expires.
 * Clearing the cookie removes it from this browser, which is sufficient for
 * Part A's scope. Truly revoking a token before expiry would require a
 * server-side blocklist, which is noted as a future enhancement.
 */
exports.postLogout = (req, res) => {
  // The options must match those used when the cookie was set, or the
  // browser will not recognise it as the same cookie and will not clear it.
  res.clearCookie(COOKIE_NAME, getCookieOptions());
  res.redirect('/auth/login');
};