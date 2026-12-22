
const express = require("express");
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getAllBookings,
    updateBookingStatus,
    cancelMyBooking
} = require("../controllers/bookingController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const adminOnly = authorizeRoles("admin");
const customerOnly = authorizeRoles("customer");

// CUSTOMER ROUTES
router.post("/", protect, customerOnly, createBooking);
router.get("/my-bookings", protect, customerOnly, getMyBookings);
router.put("/:id/cancel", protect, customerOnly, cancelMyBooking);

// ADMIN ROUTES
router.get("/", protect, adminOnly, getAllBookings);
router.put("/:id/status", protect, adminOnly, updateBookingStatus);

module.exports = router;
