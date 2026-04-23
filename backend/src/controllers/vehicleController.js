const vehicleModel = require('../models/vehicleModel');

const addVehicle = async (req, res, next) => {
    try {
        const { license_plate, vehicle_type, owner_name, owner_contact } = req.body;

        if (!license_plate || !vehicle_type) {
            return res.status(400).json({ success: false, message: 'License plate and vehicle type are required' });
        }

        // Check if vehicle already exists
        const existingVehicle = await vehicleModel.getVehicleByLicensePlate(license_plate);
        if (existingVehicle) {
            return res.status(409).json({ success: false, message: 'Vehicle already registered' });
        }

        const vehicleId = await vehicleModel.addVehicle({ license_plate, vehicle_type, owner_name, owner_contact });
        res.status(201).json({ success: true, message: 'Vehicle added successfully', data: { id: vehicleId, license_plate } });
    } catch (error) {
        next(error); // Pass to global error handler
    }
};

module.exports = {
    addVehicle
};
