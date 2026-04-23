const express = require('express');
const router = express.Router();
const parkingController = require('../controllers/parkingController');

// GET /api/parking/slots (All slots for dashboard)
router.get('/slots', parkingController.getAllSlots);

// GET /api/parking/slots/available
router.get('/slots/available', parkingController.getAvailableSlots);

// POST /api/parking/book
router.post('/book', parkingController.bookSlot);

// POST /api/parking/entry
router.post('/entry', parkingController.vehicleEntry);

// POST /api/parking/exit
router.post('/exit', parkingController.vehicleExit);

// GET /api/parking/bill/:bookingId
router.get('/bill/:bookingId', parkingController.generateBill);

module.exports = router;
