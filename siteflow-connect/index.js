// MUST BE LINE 1: Load environment variables before any other requires run
require('dotenv').config();

const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');

// Cached MongoDB connection handler
const connectDB = require('./config/db');

// Soft auth check - populates res.locals.currentUser for the templates
const { attachUser } = require('./middleware/auth');

// Route modules & Controllers
const authRoutes = require('./routes/authRoutes');
const clientRoutes = require('./routes/clientRoutes');
const projectRoutes = require('./routes/projectRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');
const globalEquipmentRoutes = require('./routes/globalEquipmentRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

const app = express();

const PORT = process.env.PORT || 3000;

/* ------------------------------------------------------------------
 * View engine setup
 * ------------------------------------------------------------------ */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

/* ------------------------------------------------------------------
 * Core middleware
 * ------------------------------------------------------------------ */
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

/* ------------------------------------------------------------------
 * Database connection guard
 * ------------------------------------------------------------------ */
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

/* ------------------------------------------------------------------
 * Attach current user to views
 * ------------------------------------------------------------------ */
app.use(attachUser);

/* ------------------------------------------------------------------
 * Routes
 * ------------------------------------------------------------------ */

// Root route
app.get('/', (req, res) => {
  if (res.locals.currentUser) {
    return res.redirect('/clients');
  }
  return res.redirect('/auth/login');
});

// Authentication
app.use('/auth', authRoutes);

// Client directory and CRUD
app.use('/clients', clientRoutes);

// Master Equipment Inventory (Global)
app.use('/equipment', globalEquipmentRoutes);

// PART B: Mount project, equipment & logbook routes
app.use('/clients/:clientId/projects', projectRoutes);
app.use('/clients/:clientId/projects/:projectId/equipment', equipmentRoutes);
app.use('/clients/:clientId/projects/:projectId/logbook', attendanceRoutes);

/* ------------------------------------------------------------------
 * 404 handler
 * ------------------------------------------------------------------ */
app.use((req, res) => {
  res.status(404).send('404 - Page not found');
});

/* ------------------------------------------------------------------
 * Global error handler
 * ------------------------------------------------------------------ */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).send('500 - Something went wrong');
});

/* ------------------------------------------------------------------
 * Server startup
 * ------------------------------------------------------------------ */
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`SiteFlow Connect running on http://localhost:${PORT}`);
  });
}

module.exports = app;