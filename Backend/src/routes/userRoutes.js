
const express = require("express");

const router = express.Router();

// Authentication middleware
const protect = require("../middleware/authMiddleware");

// Role-based authorization middleware
const authorizeRoles = require("../middleware/roleMiddleware");

// Import user controller functions
const {
    getMyProfile,
    updateMyProfile,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
} = require("../controllers/userController");

// Define roles
const adminOnly = authorizeRoles("admin");
const customerOnly = authorizeRoles("customer");

// =====================================
// CUSTOMER ROUTES
// =====================================

// 1. Customer views own profile
router.get("/profile", protect, customerOnly, getMyProfile);

// 2. Customer updates own profile
router.put("/profile", protect, customerOnly, updateMyProfile);


// =====================================
// ADMIN ROUTES
// =====================================

// 3. Admin views all users
router.get("/", protect, adminOnly, getAllUsers);

// 4. Admin views user by ID
router.get("/:id", protect, adminOnly, getUserById);

// 5. Admin updates user by ID
router.put("/:id", protect, adminOnly, updateUser);

// 6. Admin deletes user by ID
router.delete("/:id", protect, adminOnly, deleteUser);


module.exports = router;
