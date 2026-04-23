const express = require('express');
const router = express.Router();
const { handleSensorUpdate } = require('../controllers/iotController');

// POST /api/iot/sensor
// Called by ESP32/Arduino when a sensor detects a change in slot occupancy
router.post('/sensor', handleSensorUpdate);

module.exports = router;
