const express = require('express');
const router = express.Router();
const equipmentController = require('../controllers/equipmentController');

// All routes relative to /equipment
router.get('/', equipmentController.getAllEquipment);
router.get('/new', equipmentController.renderCreateGlobalForm);
router.post('/', equipmentController.createGlobalEquipment);
router.get('/:id/edit', equipmentController.renderEditGlobalForm);
router.post('/:id/edit', equipmentController.updateGlobalEquipment);
router.get('/:id/history', equipmentController.getEquipmentHistory);
router.post('/:id/delete', equipmentController.deleteGlobalEquipment);

module.exports = router;