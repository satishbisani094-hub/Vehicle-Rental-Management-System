
const express = require("express");

const router = express.Router();

// ==========================================
// 1. IMPORT AUTHENTICATION CONTROLLER
// ==========================================

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

// ==========================================
// 2. IMPORT AUTHENTICATION MIDDLEWARE
// ==========================================

const protect = require("../middleware/authMiddleware");

// ==========================================
// 3. IMPORT ROLE-BASED MIDDLEWARE
// ==========================================

const authorizeRoles = require("../middleware/roleMiddleware");

// ==========================================
// 4. IMPORT VALIDATION MIDDLEWARE
// ==========================================

const {
    validateRequiredFields,
    validateEmail,
    validatePassword
} = require("../middleware/validationMiddleware");

// ==========================================
// 5. DEBUGGING: VERIFY ALL IMPORTS
// ==========================================

console.log("\n========== AUTH ROUTES DEBUG ==========");

console.log("registerUser:", typeof registerUser);
console.log("loginUser:", typeof loginUser);
console.log("protect:", typeof protect);
console.log("authorizeRoles:", typeof authorizeRoles);
console.log("validateRequiredFields:", typeof validateRequiredFields);
console.log("validateEmail:", typeof validateEmail);
console.log("validatePassword:", typeof validatePassword);

// Stop startup if an imported function is missing

if (typeof registerUser !== "function") {
    throw new Error("registerUser is not exported correctly");
}

if (typeof loginUser !== "function") {
    throw new Error("loginUser is not exported correctly");
}

if (typeof protect !== "function") {
    throw new Error("protect middleware is not exported correctly");
}

if (typeof authorizeRoles !== "function") {
    throw new Error("authorizeRoles middleware is not exported correctly");
}

if (typeof validateRequiredFields !== "function") {
    throw new Error("validateRequiredFields is not exported correctly");
}

if (typeof validateEmail !== "function") {
    throw new Error("validateEmail is not exported correctly");
}

if (typeof validatePassword !== "function") {
    throw new Error("validatePassword is not exported correctly");
}

console.log("All authentication imports verified!");
console.log("=======================================\n");

// ==========================================
// 6. CUSTOMER REGISTRATION
// ==========================================

router.post(
    "/register",
    validateRequiredFields(["name", "email", "password"]),
    validateEmail,
    validatePassword,
    registerUser
);

// ==========================================
// 7. CUSTOMER AND ADMIN LOGIN
// ==========================================

router.post(
    "/login",
    validateRequiredFields(["email", "password"]),
    validateEmail,
    validatePassword,
    loginUser
);

// ==========================================
// 8. PROTECTED USER PROFILE
// ==========================================

router.get("/profile", protect, (req, res) => {

    return res.status(200).json({
        success: true,
        message: "You accessed a protected route successfully",
        user: {
            id: req.user.id,
            role: req.user.role
        }
    });

});

// ==========================================
// 9. ADMIN-ONLY TEST API
// ==========================================

router.get(
    "/admin-test",
    protect,
    authorizeRoles("admin"),
    (req, res) => {

        return res.status(200).json({
            success: true,
            message: "Welcome Admin! Access granted."
        });

    }
);

// ==========================================
// 10. CUSTOMER-ONLY TEST API
// ==========================================

router.get(
    "/customer-test",
    protect,
    authorizeRoles("customer"),
    (req, res) => {

        return res.status(200).json({
            success: true,
            message: "Welcome Customer! Access granted."
        });

    }
);

// ==========================================
// 11. EXPORT ROUTER
// ==========================================

module.exports = router;
