
const mongoose = require("mongoose");

const Rental = require("../models/Rental");
const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");
const Payment = require("../models/Payment");

const LATE_FEE_PER_DAY = 500;

// Get logged-in customer ID safely
const getCustomerId = (req) => {
    if (!req.user) return null;
    return req.user.id || req.user._id;
};

// Validate MongoDB ObjectId
const isValidId = (id) => mongoose.isValidObjectId(id);

// Validate a real YYYY-MM-DD calendar date
const isValidDateString = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
};

// Compare two dates by UTC calendar day
const getUtcDay = (date) =>
    Date.UTC(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate()
    );


// ========================================
// 1. ADMIN: START RENTAL
// ========================================
const startRental = async (req, res) => {
    try {
        const { bookingId } = req.params;

        if (!isValidId(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        if (booking.status !== "confirmed") {
            return res.status(400).json({
                success: false,
                message: "Only confirmed bookings can start a rental"
            });
        }

        // A successful payment is required before rental starts
        const successfulPayment = await Payment.findOne({
            booking: booking._id,
            customer: booking.customer,
            status: "successful"
        });

        if (!successfulPayment) {
            return res.status(400).json({
                success: false,
                message: "Rental cannot start without successful payment"
            });
        }

        // One rental per booking
        const existingRental = await Rental.findOne({
            booking: booking._id
        });

        if (existingRental) {
            return res.status(409).json({
                success: false,
                message: "A rental already exists for this booking"
            });
        }

        const vehicle = await Vehicle.findById(booking.vehicle);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        if (vehicle.status !== "available") {
            return res.status(400).json({
                success: false,
                message: vehicle.status === "maintenance"
                    ? "Vehicle is under maintenance"
                    : "Vehicle is not available for rental"
            });
        }

        if (
            !Number.isFinite(booking.totalAmount) ||
            booking.totalAmount < 0 ||
            !booking.returnDate ||
            Number.isNaN(new Date(booking.returnDate).getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Booking contains invalid rental details"
            });
        }

        const rental = await Rental.create({
            booking: booking._id,
            customer: booking.customer,
            vehicle: booking.vehicle,
            actualPickupDate: new Date(),
            expectedReturnDate: booking.returnDate,
            rentalAmount: booking.totalAmount,
            lateFee: 0,
            totalAmount: booking.totalAmount,
            status: "ongoing"
        });

        vehicle.status = "booked";
        await vehicle.save();

        return res.status(201).json({
            success: true,
            message: "Rental started successfully",
            rental
        });

    } catch (error) {
        console.error("Start rental error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A rental already exists for this booking"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to start rental"
        });
    }
};


// ========================================
// 2. ADMIN: VIEW ALL RENTALS
// ========================================
const getAllRentals = async (req, res) => {
    try {
        const rentals = await Rental.find()
            .populate("customer", "name email phone")
            .populate("vehicle")
            .populate("booking")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: rentals.length,
            rentals
        });

    } catch (error) {
        console.error("Get all rentals error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rentals"
        });
    }
};


// ========================================
// 3. ADMIN: VIEW SINGLE RENTAL
// ========================================
const getRentalById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental ID"
            });
        }

        const rental = await Rental.findById(id)
            .populate("customer", "name email phone")
            .populate("vehicle")
            .populate("booking");

        if (!rental) {
            return res.status(404).json({
                success: false,
                message: "Rental not found"
            });
        }

        return res.status(200).json({
            success: true,
            rental
        });

    } catch (error) {
        console.error("Get rental error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental"
        });
    }
};


// ========================================
// 4. ADMIN: COMPLETE RENTAL
// ========================================
const completeRental = async (req, res) => {
    try {
        const { id } = req.params;
        const { actualReturnDate } = req.body || {};

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental ID"
            });
        }

        const rental = await Rental.findById(id);

        if (!rental) {
            return res.status(404).json({
                success: false,
                message: "Rental not found"
            });
        }

        if (rental.status !== "ongoing") {
            return res.status(400).json({
                success: false,
                message: "Only ongoing rentals can be completed"
            });
        }

        if (
            actualReturnDate !== undefined &&
            !isValidDateString(actualReturnDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Actual return date must be a valid YYYY-MM-DD date"
            });
        }

        const returnDate = actualReturnDate
            ? new Date(`${actualReturnDate}T00:00:00.000Z`)
            : new Date();

        if (returnDate > new Date()) {
            return res.status(400).json({
                success: false,
                message: "Actual return date cannot be in the future"
            });
        }

        if (
            getUtcDay(returnDate) <
            getUtcDay(new Date(rental.actualPickupDate))
        ) {
            return res.status(400).json({
                success: false,
                message: "Return date cannot be before pickup date"
            });
        }

        if (
            !rental.expectedReturnDate ||
            Number.isNaN(new Date(rental.expectedReturnDate).getTime()) ||
            !Number.isFinite(rental.rentalAmount) ||
            rental.rentalAmount < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Rental contains invalid date or amount details"
            });
        }

        const expectedDay = getUtcDay(
            new Date(rental.expectedReturnDate)
        );

        const actualDay = getUtcDay(returnDate);

        const daysLate = Math.max(
            0,
            Math.ceil(
                (actualDay - expectedDay) / (1000 * 60 * 60 * 24)
            )
        );

        const lateFee = daysLate * LATE_FEE_PER_DAY;
        const totalAmount = rental.rentalAmount + lateFee;

        const booking = await Booking.findById(rental.booking);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Related booking not found"
            });
        }

        const vehicle = await Vehicle.findById(rental.vehicle);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Related vehicle not found"
            });
        }

        // Update rental
        rental.actualReturnDate = returnDate;
        rental.lateFee = lateFee;
        rental.totalAmount = totalAmount;
        rental.status = "completed";

        await rental.save();

        // Update booking
        booking.status = "completed";
        await booking.save();

        // Make vehicle available again
        vehicle.status = "available";
        await vehicle.save();

        return res.status(200).json({
            success: true,
            message: "Rental completed successfully",
            daysLate,
            lateFee,
            rental
        });

    } catch (error) {
        console.error("Complete rental error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to complete rental"
        });
    }
};


// ========================================
// 5. CUSTOMER: VIEW OWN RENTAL HISTORY
// ========================================
const getMyRentals = async (req, res) => {
    try {
        const customerId = getCustomerId(req);

        if (!isValidId(customerId)) {
            return res.status(401).json({
                success: false,
                message: "Valid customer authentication is required"
            });
        }

        const rentals = await Rental.find({
            customer: customerId
        })
            .populate("vehicle")
            .populate("booking")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: rentals.length,
            rentals
        });

    } catch (error) {
        console.error("Get my rentals error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve your rentals"
        });
    }
};


// ========================================
// EXPORT ALL RENTAL CONTROLLERS
// ========================================
module.exports = {
    startRental,
    getAllRentals,
    getRentalById,
    completeRental,
    getMyRentals
};
