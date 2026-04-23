const parkingModel = require('../models/parkingModel');

const getAllSlots = async (req, res, next) => {
    try {
        const slots = await parkingModel.getAllSlots();
        res.status(200).json({ success: true, count: slots.length, data: slots });
    } catch (error) {
        next(error);
    }
};

const getAvailableSlots = async (req, res, next) => {
    try {
        const { type } = req.query;
        const slots = await parkingModel.getAvailableSlots(type);
        res.status(200).json({ success: true, count: slots.length, data: slots });
    } catch (error) {
        next(error);
    }
};

const bookSlot = async (req, res, next) => {
    try {
        const { vehicle_id, slot_id, booking_start, booking_end } = req.body;
        if (!vehicle_id || !slot_id || !booking_start || !booking_end) {
            return res.status(400).json({ success: false, message: 'Missing required booking details' });
        }

        const bookingId = await parkingModel.createBooking(vehicle_id, slot_id, booking_start, booking_end);
        
        // Emit real-time update
        if (req.io) req.io.emit('slotsUpdated');
        
        res.status(201).json({ success: true, message: 'Slot booked successfully', data: { bookingId } });
    } catch (error) {
        if (error.message.includes('Slot is already occupied') || error.message.includes('Slot not found')) {
            return res.status(409).json({ success: false, message: error.message });
        }
        next(error);
    }
};

const vehicleEntry = async (req, res, next) => {
    try {
        const { vehicle_id, booking_id, gate_number } = req.body;
        if (!vehicle_id) {
            return res.status(400).json({ success: false, message: 'Vehicle ID is required' });
        }

        const logId = await parkingModel.recordEntry(vehicle_id, booking_id || null, gate_number || 'Main');
        
        // Emit real-time update
        if (req.io) req.io.emit('slotsUpdated');
        
        res.status(201).json({ success: true, message: 'Entry recorded', data: { logId } });
    } catch (error) {
        next(error);
    }
};

const vehicleExit = async (req, res, next) => {
    try {
        const { log_id } = req.body;
        if (!log_id) {
            return res.status(400).json({ success: false, message: 'Log ID is required' });
        }

        const success = await parkingModel.recordExit(log_id);
        if (!success) {
            return res.status(404).json({ success: false, message: 'Entry log not found' });
        }
        res.status(200).json({ success: true, message: 'Exit recorded' });
    } catch (error) {
        next(error);
    }
};

const generateBill = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        const billDetails = await parkingModel.calculateBill(bookingId);
        
        // Emit real-time updates and notification
        if (req.io) {
            req.io.emit('slotsUpdated');
            req.io.emit('slotAvailable', { message: 'A slot has just become available!' });
        }
        
        res.status(200).json({ success: true, message: 'Bill generated and slot freed', data: billDetails });
    } catch (error) {
        if (error.message.includes('Booking not found')) {
            return res.status(404).json({ success: false, message: error.message });
        }
        next(error);
    }
};

module.exports = {
    getAllSlots,
    getAvailableSlots,
    bookSlot,
    vehicleEntry,
    vehicleExit,
    generateBill
};
