const express = require('express');
const router = express.Router({ mergeParams: true }); // mergeParams keeps :clientId and :projectId accessible
const equipmentController = require('../controllers/equipmentController');

// List equipment on site
router.get('/', equipmentController.getEquipmentByProject);

// Render add/allocate form
router.get('/new', equipmentController.renderNewEquipmentForm);

// Handle allocation POST
router.post('/', equipmentController.createEquipment);

// Remove/Return equipment
router.post('/:equipmentId/delete', equipmentController.deleteEquipment);

module.exports = router;