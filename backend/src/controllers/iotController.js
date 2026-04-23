const { db } = require('../config/db');

const handleSensorUpdate = async (req, res, next) => {
    try {
        const { slot_id, slot_number, status } = req.body;

        if (!slot_id || !status) {
            return res.status(400).json({ success: false, message: 'slot_id and status are required' });
        }

        const validStatuses = ['available', 'occupied', 'reserved', 'maintenance'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
        }

        // Update the slot status
        const [result] = await db.query(
            'UPDATE Slots SET status = ? WHERE id = ?',
            [status, slot_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Slot not found' });
        }

        console.log(`[IoT] Sensor update: Slot ${slot_number || slot_id} → ${status}`);

        // Emit WebSocket event so the React dashboard updates in real-time
        if (req.io) {
            req.io.emit('slotsUpdated');
            if (status === 'available') {
                req.io.emit('slotAvailable', { 
                    message: `Slot ${slot_number || slot_id} is now available!` 
                });
            }
        }

        res.status(200).json({ 
            success: true, 
            message: `Slot ${slot_number || slot_id} status updated to "${status}"` 
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { handleSensorUpdate };
