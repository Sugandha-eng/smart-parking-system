const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');

// POST /api/vehicles
router.post('/', vehicleController.addVehicle);

module.exports = router;
