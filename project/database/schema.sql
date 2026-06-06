-- Smart Parking Management System Schema

CREATE DATABASE IF NOT EXISTS smart_parking_db;
USE smart_parking_db;

-- ---------------------------------------------------------
-- 1. Vehicles Table
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS Vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    license_plate VARCHAR(20) UNIQUE NOT NULL,
    vehicle_type ENUM('car', 'motorcycle', 'truck') NOT NULL DEFAULT 'car',
    owner_name VARCHAR(100),
    owner_contact VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- 2. Slots Table
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS Slots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slot_number VARCHAR(20) UNIQUE NOT NULL,
    slot_type ENUM('compact', 'standard', 'large', 'ev_charging', 'handicapped') NOT NULL DEFAULT 'standard',
    status ENUM('available', 'occupied', 'reserved', 'maintenance') DEFAULT 'available',
    floor_level INT DEFAULT 1,
    hourly_rate DECIMAL(10, 2) NOT NULL,
    INDEX idx_slot_status (status),
    INDEX idx_slot_type (slot_type)
);

-- ---------------------------------------------------------
-- 3. Bookings Table
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS Bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    slot_id INT NOT NULL,
    booking_start DATETIME NOT NULL,
    booking_end DATETIME NOT NULL,
    status ENUM('active', 'completed', 'cancelled') DEFAULT 'active',
    total_amount DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES Vehicles(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (slot_id) REFERENCES Slots(id) ON DELETE RESTRICT ON UPDATE CASCADE,
    INDEX idx_booking_status (status),
    INDEX idx_booking_dates (booking_start, booking_end)
);

-- ---------------------------------------------------------
-- 4. EntryExitLogs Table
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS EntryExitLogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    booking_id INT, -- Optional: Can be NULL if it's a walk-in without a prior booking system
    entry_time DATETIME NOT NULL,
    exit_time DATETIME,
    gate_number VARCHAR(10),
    FOREIGN KEY (vehicle_id) REFERENCES Vehicles(id) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES Bookings(id) ON DELETE SET NULL ON UPDATE CASCADE,
    INDEX idx_entry_time (entry_time),
    INDEX idx_exit_time (exit_time)
);

-- ---------------------------------------------------------
-- SAMPLE DATA (INSERT QUERIES)
-- ---------------------------------------------------------

-- Insert Sample Vehicles
INSERT INTO Vehicles (license_plate, vehicle_type, owner_name, owner_contact) VALUES
('MH-01-AB-1234', 'car', 'John Doe', '9876543210'),
('KA-05-XY-9876', 'motorcycle', 'Jane Smith', '8765432109'),
('DL-04-MN-4567', 'car', 'Alice Johnson', '7654321098');

-- Insert Sample Slots
INSERT INTO Slots (slot_number, slot_type, status, floor_level, hourly_rate) VALUES
('A-01', 'standard', 'available', 1, 50.00),
('A-02', 'handicapped', 'available', 1, 40.00),
('B-01', 'ev_charging', 'available', 2, 80.00),
('B-02', 'compact', 'occupied', 2, 30.00);

-- Insert Sample Bookings
INSERT INTO Bookings (vehicle_id, slot_id, booking_start, booking_end, status, total_amount) VALUES
(1, 1, '2026-04-23 10:00:00', '2026-04-23 12:00:00', 'completed', 100.00),
(2, 4, '2026-04-23 14:00:00', '2026-04-23 18:00:00', 'active', NULL); -- Total amount calculated on exit

-- Insert Sample EntryExitLogs
INSERT INTO EntryExitLogs (vehicle_id, booking_id, entry_time, exit_time, gate_number) VALUES
(1, 1, '2026-04-23 09:55:00', '2026-04-23 12:05:00', 'Gate-1'),
(2, 2, '2026-04-23 13:50:00', NULL, 'Gate-2'); -- Still parked, no exit time yet
