const express = require('express');
const router = express.Router({ mergeParams: true });
const attendanceController = require('../controllers/attendanceController');

// View logbook
router.get('/', attendanceController.getLogbookByProject);

// Render new log form
router.get('/new', attendanceController.renderNewLogForm);

// Submit new log entry
router.post('/', attendanceController.createLogEntry);

// Delete log entry
router.post('/:logId/delete', attendanceController.deleteLogEntry);

module.exports = router;