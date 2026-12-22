
const mongoose = require("mongoose");

const Vehicle = require("../models/Vehicle");
const Booking = require("../models/Booking");
const Rental = require("../models/Rental");

// Fields that can be changed by an admin
const ALLOWED_FIELDS = [
    "vehicleName",
    "vehicleType",
    "registrationNumber",
    "brand",
    "model",
    "manufacturingYear",
    "fuelType",
    "transmission",
    "seatingCapacity",
    "pricePerDay",
    "status",
    "description",
    "imageUrl"
];

// Normalize registration number
const normalizeRegistrationNumber = (value) => {
    if (typeof value !== "string") return value;
    return value.trim().toUpperCase();
};

// Validate numeric vehicle fields
const validateNumericFields = (data) => {
    const numericFields = [
        "manufacturingYear",
        "seatingCapacity",
        "pricePerDay"
    ];

    for (const field of numericFields) {
        if (data[field] !== undefined) {
            const value = Number(data[field]);

            if (!Number.isFinite(value) || value <= 0) {
                return `${field} must be a positive number`;
            }

            data[field] = value;
        }
    }

    return null;
};

// Handle common database errors
const handleVehicleError = (error, res, action) => {
    console.error(`${action} Vehicle Error:`, error);

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Vehicle registration number already exists"
        });
    }

    if (
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return res.status(500).json({
        success: false,
        message: `Server error while ${action.toLowerCase()} vehicle`
    });
};


// ========================================
// 1. ADMIN: ADD A NEW VEHICLE
// ========================================
const addVehicle = async (req, res) => {
    try {
        const body = req.body || {};

        const requiredFields = [
            "vehicleName",
            "vehicleType",
            "registrationNumber",
            "brand",
            "model",
            "manufacturingYear",
            "fuelType",
            "transmission",
            "seatingCapacity",
            "pricePerDay"
        ];

        for (const field of requiredFields) {
            const value = body[field];

            if (
                value === undefined ||
                value === null ||
                (typeof value === "string" && !value.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: `Please provide ${field}`
                });
            }
        }

        const vehicleData = {};

        for (const field of ALLOWED_FIELDS) {
            if (body[field] !== undefined) {
                vehicleData[field] = body[field];
            }
        }

        vehicleData.registrationNumber =
            normalizeRegistrationNumber(vehicleData.registrationNumber);

        const numericError = validateNumericFields(vehicleData);

        if (numericError) {
            return res.status(400).json({
                success: false,
                message: numericError
            });
        }

        const existingVehicle = await Vehicle.findOne({
            registrationNumber: vehicleData.registrationNumber
        });

        if (existingVehicle) {
            return res.status(409).json({
                success: false,
                message: "Vehicle registration number already exists"
            });
        }

        const vehicle = await Vehicle.create(vehicleData);

        return res.status(201).json({
            success: true,
            message: "Vehicle added successfully",
            vehicle
        });

    } catch (error) {
        return handleVehicleError(error, res, "Adding");
    }
};


// ========================================
// 2. GET ALL VEHICLES
// ========================================
const getAllVehicles = async (req, res) => {
    try {
        const vehicles = await Vehicle.find().sort({
            createdAt: -1
        });

        return res.status(200).json({
            success: true,
            count: vehicles.length,
            vehicles
        });

    } catch (error) {
        console.error("Get Vehicles Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching vehicles"
        });
    }
};


// ========================================
// 3. GET VEHICLE BY ID
// ========================================
const getVehicleById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const vehicle = await Vehicle.findById(id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        return res.status(200).json({
            success: true,
            vehicle
        });

    } catch (error) {
        console.error("Get Vehicle Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching vehicle"
        });
    }
};


// ========================================
// 4. ADMIN: UPDATE VEHICLE
// ========================================
const updateVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const updates = {};

        for (const field of ALLOWED_FIELDS) {
            if (body[field] !== undefined) {
                updates[field] = body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update"
            });
        }

        if (updates.registrationNumber !== undefined) {
            if (
                typeof updates.registrationNumber !== "string" ||
                !updates.registrationNumber.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Registration number cannot be empty"
                });
            }

            updates.registrationNumber =
                normalizeRegistrationNumber(updates.registrationNumber);
        }

        const numericError = validateNumericFields(updates);

        if (numericError) {
            return res.status(400).json({
                success: false,
                message: numericError
            });
        }

        const vehicle = await Vehicle.findByIdAndUpdate(
            id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Vehicle updated successfully",
            vehicle
        });

    } catch (error) {
        return handleVehicleError(error, res, "Updating");
    }
};


// ========================================
// 5. ADMIN: DELETE VEHICLE
// ========================================
const deleteVehicle = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const vehicle = await Vehicle.findById(id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        // Do not delete vehicles referenced by existing bookings
        const existingBooking = await Booking.findOne({
            vehicle: vehicle._id
        });

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete this vehicle because booking records exist"
            });
        }

        // Do not delete vehicles referenced by existing rentals
        const existingRental = await Rental.findOne({
            vehicle: vehicle._id
        });

        if (existingRental) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete this vehicle because rental records exist"
            });
        }

        await Vehicle.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Vehicle deleted successfully"
        });

    } catch (error) {
        console.error("Delete Vehicle Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting vehicle"
        });
    }
};


// ========================================
// EXPORT ALL VEHICLE CONTROLLERS
// ========================================
module.exports = {
    addVehicle,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
};
