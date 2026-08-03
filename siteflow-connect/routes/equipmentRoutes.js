const express = require('express');
// mergeParams: true ensures :clientId and :projectId from parent router are available
const router = express.Router({ mergeParams: true });
const equipmentController = require('../controllers/equipmentController');

// Site-specific project equipment routes
router.get('/', equipmentController.getEquipmentByProject);
router.get('/allocate', equipmentController.renderAllocateForm);
router.post('/allocate', equipmentController.allocateEquipmentToProject);
router.post('/:equipmentId/release', equipmentController.releaseEquipmentFromProject);
router.post('/:equipmentId/delete', equipmentController.releaseEquipmentFromProject);

module.exports = router;