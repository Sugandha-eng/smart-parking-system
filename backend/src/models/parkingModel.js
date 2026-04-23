const { db } = require('../config/db');
const { calculateParkingFee } = require('../utils/billing');

// Get all slots (For the dashboard)
const getAllSlots = async () => {
    const [rows] = await db.query('SELECT * FROM Slots');
    return rows;
};

// Get all available slots
const getAvailableSlots = async (type) => {
    let query = 'SELECT * FROM Slots WHERE status = "available"';
    const params = [];
    
    if (type) {
        query += ' AND slot_type = ?';
        params.push(type);
    }
    
    const [rows] = await db.query(query, params);
    return rows;
};

// Transaction: Book a slot
const createBooking = async (vehicleId, slotId, startTime, endTime) => {
    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
        // Lock the slot to prevent double booking
        const [slots] = await connection.query('SELECT status FROM Slots WHERE id = ? FOR UPDATE', [slotId]);
        
        if (slots.length === 0) throw new Error('Slot not found');
        if (slots[0].status !== 'available') throw new Error('Slot is already occupied or reserved');

        // Insert booking
        const [result] = await connection.query(
            'INSERT INTO Bookings (vehicle_id, slot_id, booking_start, booking_end) VALUES (?, ?, ?, ?)',
            [vehicleId, slotId, startTime, endTime]
        );
        const bookingId = result.insertId;

        // Update slot status
        await connection.query('UPDATE Slots SET status = "reserved" WHERE id = ?', [slotId]);

        await connection.commit();
        return bookingId;
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// Record Vehicle Entry
const recordEntry = async (vehicleId, bookingId, gate) => {
    const [result] = await db.query(
        'INSERT INTO EntryExitLogs (vehicle_id, booking_id, entry_time, gate_number) VALUES (?, ?, NOW(), ?)',
        [vehicleId, bookingId, gate]
    );
    
    // Update slot status to occupied if there's a booking
    if (bookingId) {
        await db.query(`
            UPDATE Slots s
            JOIN Bookings b ON s.id = b.slot_id
            SET s.status = 'occupied'
            WHERE b.id = ?
        `, [bookingId]);
    }
    
    return result.insertId;
};

// Record Vehicle Exit
const recordExit = async (logId) => {
    const [result] = await db.query(
        'UPDATE EntryExitLogs SET exit_time = NOW() WHERE id = ?', [logId]
    );
    return result.affectedRows > 0;
};

// Generate Bill
const calculateBill = async (bookingId) => {
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
        // Get booking and slot hourly rate
        const [rows] = await connection.query(`
            SELECT b.*, s.hourly_rate 
            FROM Bookings b 
            JOIN Slots s ON b.slot_id = s.id 
            WHERE b.id = ? FOR UPDATE
        `, [bookingId]);
        
        if (rows.length === 0) throw new Error('Booking not found');
        const booking = rows[0];
        
        // Fetch actual entry and exit logs for accurate duration calculation
        const [logs] = await connection.query(
            'SELECT entry_time, exit_time FROM EntryExitLogs WHERE booking_id = ? ORDER BY id DESC LIMIT 1',
            [bookingId]
        );

        let entryTime, exitTime;
        if (logs.length > 0 && logs[0].entry_time && logs[0].exit_time) {
            // Use actual physical entry and exit times
            entryTime = new Date(logs[0].entry_time);
            exitTime = new Date(logs[0].exit_time);
        } else {
            // Fallback to scheduled booking times
            entryTime = new Date(booking.booking_start);
            exitTime = new Date();
        }
        
        const bookingEnd = new Date(booking.booking_end);
        
        // Apply advanced billing logic (time-based + peak + overtime)
        const { totalAmount, breakdown, rates } = calculateParkingFee(entryTime, exitTime, bookingEnd);
        
        // Update booking and free the slot
        await connection.query('UPDATE Bookings SET status = "completed", total_amount = ? WHERE id = ?', [totalAmount, bookingId]);
        await connection.query('UPDATE Slots SET status = "available" WHERE id = ?', [booking.slot_id]);
        
        await connection.commit();
        return { totalAmount, breakdown, rates, entryTime, exitTime, bookingEnd };
    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

module.exports = {
    getAllSlots,
    getAvailableSlots,
    createBooking,
    recordEntry,
    recordExit,
    calculateBill
};
