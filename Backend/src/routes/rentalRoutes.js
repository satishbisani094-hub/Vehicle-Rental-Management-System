
const express = require("express");
const router = express.Router();

const {
    startRental,
    getAllRentals,
    getRentalById,
    completeRental,
    getMyRentals
} = require("../controllers/rentalController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const adminOnly = authorizeRoles("admin");
const customerOnly = authorizeRoles("customer");

// CUSTOMER ROUTE
router.get("/my-rentals", protect, customerOnly, getMyRentals);

// ADMIN ROUTES
router.post("/start/:bookingId", protect, adminOnly, startRental);
router.get("/", protect, adminOnly, getAllRentals);
router.get("/:id", protect, adminOnly, getRentalById);
router.put("/:id/complete", protect, adminOnly, completeRental);

module.exports = router;
