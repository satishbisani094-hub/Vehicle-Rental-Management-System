
const mongoose = require("mongoose");

const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");

// ==========================================
// HELPER: GET CUSTOMER ID
// ==========================================
const getCustomerId = (req) => {
    if (!req.user) return null;

    return req.user.id || req.user._id;
};

// ==========================================
// HELPER: VALIDATE CUSTOMER ID
// ==========================================
const isValidCustomer = (customerId) => {
    return customerId && mongoose.isValidObjectId(customerId);
};

// ==========================================
// CREATE BOOKING
// ==========================================
const createBooking = async (req, res) => {
    try {
        const { vehicleId, pickupDate, returnDate } = req.body || {};

        const customerId = getCustomerId(req);

        if (!isValidCustomer(customerId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid customer authentication"
            });
        }

        // Validate required fields
        if (!vehicleId || !pickupDate || !returnDate) {
            return res.status(400).json({
                success: false,
                message: "Vehicle ID, pickup date and return date are required"
            });
        }

        // Validate vehicle ID
        if (!mongoose.isValidObjectId(vehicleId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        // Validate date types and format
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (
            typeof pickupDate !== "string" ||
            typeof returnDate !== "string" ||
            !datePattern.test(pickupDate) ||
            !datePattern.test(returnDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Dates must use YYYY-MM-DD format"
            });
        }

        const startDate = new Date(`${pickupDate}T00:00:00.000Z`);
        const endDate = new Date(`${returnDate}T00:00:00.000Z`);

        // Validate actual calendar dates
        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            startDate.toISOString().slice(0, 10) !== pickupDate ||
            endDate.toISOString().slice(0, 10) !== returnDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid calendar date"
            });
        }

        // Pickup date cannot be in the past
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        if (startDate < today) {
            return res.status(400).json({
                success: false,
                message: "Pickup date cannot be in the past"
            });
        }

        // Return date must be after pickup date
        if (endDate <= startDate) {
            return res.status(400).json({
                success: false,
                message: "Return date must be after pickup date"
            });
        }

        // Find vehicle
        const vehicle = await Vehicle.findById(vehicleId);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        if (vehicle.status === "maintenance") {
            return res.status(400).json({
                success: false,
                message: "Vehicle is under maintenance"
            });
        }

        // Validate vehicle price
        const pricePerDay = vehicle.pricePerDay;

        if (
            typeof pricePerDay !== "number" ||
            !Number.isFinite(pricePerDay) ||
            pricePerDay <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle rental price"
            });
        }

        // Check overlapping active bookings
        const existingBooking = await Booking.findOne({
            vehicle: vehicleId,
            status: { $in: ["pending", "confirmed"] },
            pickupDate: { $lt: endDate },
            returnDate: { $gt: startDate }
        });

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "Vehicle is already booked for these dates"
            });
        }

        // Calculate rental amount
        const millisecondsPerDay = 24 * 60 * 60 * 1000;

        const numberOfDays = Math.ceil(
            (endDate.getTime() - startDate.getTime()) /
            millisecondsPerDay
        );

        const totalAmount = pricePerDay * numberOfDays;

        if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking amount"
            });
        }

        // Create booking
        const booking = await Booking.create({
            customer: customerId,
            vehicle: vehicleId,
            pickupDate: startDate,
            returnDate: endDate,
            numberOfDays,
            pricePerDay,
            totalAmount,
            status: "pending"
        });

        return res.status(201).json({
            success: true,
            message: "Vehicle booked successfully",
            booking
        });

    } catch (error) {
        console.error("Create Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create booking"
        });
    }
};

// ==========================================
// CUSTOMER: GET MY BOOKINGS
// ==========================================
const getMyBookings = async (req, res) => {
    try {
        const customerId = getCustomerId(req);

        if (!isValidCustomer(customerId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid customer authentication"
            });
        }

        const { status } = req.query;

        const allowedStatuses = [
            "pending",
            "confirmed",
            "cancelled",
            "completed"
        ];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking status"
            });
        }

        const filter = {
            customer: customerId
        };

        if (status) {
            filter.status = status;
        }

        const bookings = await Booking.find(filter)
            .populate("vehicle")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get My Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve bookings"
        });
    }
};

// ==========================================
// ADMIN: GET ALL BOOKINGS
// ==========================================
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("customer", "name email phone")
            .populate("vehicle")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get All Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve all bookings"
        });
    }
};

// ==========================================
// ADMIN: UPDATE BOOKING STATUS
// ==========================================
const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        if (!["confirmed", "cancelled"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be confirmed or cancelled"
            });
        }

        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending bookings can be updated"
            });
        }

        // Check other active bookings before confirmation
        if (status === "confirmed") {
            const overlappingBooking = await Booking.findOne({
                _id: { $ne: booking._id },
                vehicle: booking.vehicle,
                status: { $in: ["pending", "confirmed"] },
                pickupDate: { $lt: booking.returnDate },
                returnDate: { $gt: booking.pickupDate }
            });

            if (overlappingBooking) {
                return res.status(409).json({
                    success: false,
                    message: "Another active booking overlaps these dates"
                });
            }
        }

        booking.status = status;

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Booking status updated successfully",
            booking
        });

    } catch (error) {
        console.error("Update Booking Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update booking status"
        });
    }
};

// ==========================================
// CUSTOMER: CANCEL OWN BOOKING
// ==========================================
const cancelMyBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const customerId = getCustomerId(req);

        if (!isValidCustomer(customerId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid customer authentication"
            });
        }

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        // Find only this customer's booking
        const booking = await Booking.findOne({
            _id: id,
            customer: customerId
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (!["pending", "confirmed"].includes(booking.status)) {
            return res.status(400).json({
                success: false,
                message: "This booking cannot be cancelled"
            });
        }

        booking.status = "cancelled";

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {
        console.error("Cancel Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to cancel booking"
        });
    }
};

// ==========================================
// EXPORT ALL CONTROLLERS
// ==========================================
module.exports = {
    createBooking,
    getMyBookings,
    getAllBookings,
    updateBookingStatus,
    cancelMyBooking
};
