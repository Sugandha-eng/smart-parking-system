const { db } = require('../config/db');

const addVehicle = async (vehicleData) => {
    const { license_plate, vehicle_type, owner_name, owner_contact } = vehicleData;
    const query = `
        INSERT INTO Vehicles (license_plate, vehicle_type, owner_name, owner_contact) 
        VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [license_plate, vehicle_type, owner_name, owner_contact]);
    return result.insertId;
};

const getVehicleByLicensePlate = async (license_plate) => {
    const [rows] = await db.query('SELECT * FROM Vehicles WHERE license_plate = ?', [license_plate]);
    return rows[0];
};

module.exports = {
    addVehicle,
    getVehicleByLicensePlate
};
