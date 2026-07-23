/**
 * SiteFlow Connect - Part A
 * Application entry point.
 *
 * Responsibilities:
 *  - Load environment variables
 *  - Ensure a database connection exists for every request
 *  - Configure Express middleware
 *  - Register application routes
 *  - Start the HTTP server (local development only)
 *
 * Part A owns: authentication, client directory, client CRUD.
 * Part B (separate contributor) owns: projects, tasks, attendance, equipment.
 */

// Load .env variables into process.env.
// This MUST run before anything else reads process.env,
// including the requires of ./config/db and ./middleware/auth below.
require('dotenv').config();

const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');

// Cached MongoDB connection handler - see config/db.js for why it is cached.
const connectDB = require('./config/db');

// Soft auth check - populates res.locals.currentUser for the templates.
const { attachUser } = require('./middleware/auth');

// Route modules
const authRoutes = require('./routes/authRoutes');
const clientRoutes = require('./routes/clientRoutes');

const app = express();

// Vercel assigns the port at runtime, so never hardcode it.
const PORT = process.env.PORT || 3000;

/* ------------------------------------------------------------------
 * View engine
 * EJS renders server-side HTML templates from the /views folder.
 *
 * path.join with __dirname builds an ABSOLUTE path. A relative path
 * would resolve against the current working directory, which differs
 * between local development and the Vercel serverless environment.
 * ------------------------------------------------------------------ */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

/* ------------------------------------------------------------------
 * Core middleware
 * ORDER MATTERS - these must all run before any route handler.
 * ------------------------------------------------------------------ */

// Parses HTML form submissions (Content-Type: application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));

// Parses JSON request bodies (used by API-style requests)
app.use(express.json());

// Parses cookies so the auth middleware can read the JWT token.
// Must come BEFORE attachUser and any requireAuth guard.
app.use(cookieParser());

// Serves static assets (CSS, images, client-side JS) from /public
app.use(express.static(path.join(__dirname, 'public')));

/* ------------------------------------------------------------------
 * Database connection guard
 *
 * Runs before every route. On a normal server this resolves instantly
 * after the first request because the connection is cached. On Vercel,
 * where a cold function instance may have no connection at all, this
 * establishes one before any controller tries to query.
 *
 * PART B: place your routes AFTER this middleware so they inherit it.
 * ------------------------------------------------------------------ */
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    // Pass the failure to the global error handler at the bottom of this file.
    next(error);
  }
});

/* ------------------------------------------------------------------
 * Attach the current user to every response
 *
 * Never blocks a request. It simply makes res.locals.currentUser available
 * to all EJS templates so the header can render the correct navigation.
 * Route protection is a separate concern, handled by requireAuth inside
 * the individual route files.
 * ------------------------------------------------------------------ */
app.use(attachUser);

/* ------------------------------------------------------------------
 * Routes
 * ------------------------------------------------------------------ */

/**
 * Root route.
 * Sends signed-in users to the client directory and everyone else to login.
 */
app.get('/', (req, res) => {
  if (res.locals.currentUser) {
    return res.redirect('/clients');
  }
  return res.redirect('/auth/login');
});

// Authentication - register, login, logout (public)
app.use('/auth', authRoutes);

// Client directory and CRUD (protected - the guard is applied inside
// routes/clientRoutes.js so every route in that file inherits it)
app.use('/clients', clientRoutes);

// PART B: mount your routers here, e.g. app.use('/projects', projectRoutes);

/* ------------------------------------------------------------------
 * 404 handler
 * Runs when no route above matched the request.
 * ------------------------------------------------------------------ */
app.use((req, res) => {
  res.status(404).send('404 - Page not found');
});

/* ------------------------------------------------------------------
 * Global error handler
 * Express identifies this as an error handler by its four arguments.
 * Details are logged server-side only; the client gets a generic message.
 * ------------------------------------------------------------------ */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).send('500 - Something went wrong');
});

/* ------------------------------------------------------------------
 * Server startup
 *
 * Vercel imports this file and invokes the exported app itself - it does
 * NOT run a persistent process, so there is no port to listen on. Calling
 * app.listen() there would either fail or hold the function open.
 *
 * Vercel sets process.env.VERCEL automatically, so the listen call is
 * skipped in that environment and runs everywhere else.
 * ------------------------------------------------------------------ */
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`SiteFlow Connect running on http://localhost:${PORT}`);
  });
}

/**
 * Export the Express app so Vercel's serverless runtime can invoke it.
 * Harmless locally - nothing imports this file in development.
 */
module.exports = app;