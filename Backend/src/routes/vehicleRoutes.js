
const express = require("express");

const router = express.Router();

// Import vehicle controller functions
const {
    addVehicle,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    deleteVehicle
} = require("../controllers/vehicleController");

// Import middleware correctly
const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Create admin-only middleware
const adminOnly = authorizeRoles("admin");

// Public routes
router.get("/", getAllVehicles);
router.get("/:id", getVehicleById);

// Admin-only routes
router.post("/", protect, adminOnly, addVehicle);
router.put("/:id", protect, adminOnly, updateVehicle);
router.delete("/:id", protect, adminOnly, deleteVehicle);

module.exports = router;
