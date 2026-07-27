const express = require('express');
const router = express.Router({ mergeParams: true });
const projectController = require('../controllers/projectController');

// List projects for client
router.get('/', projectController.getProjectsByClient);

// Render create form
router.get('/new', projectController.renderNewProjectForm);

// Create project
router.post('/', projectController.createProject);

// Delete project
router.post('/:id/delete', projectController.deleteProject);

module.exports = router;