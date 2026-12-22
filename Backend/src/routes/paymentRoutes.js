
const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    makePayment,
    getMyPayments,
    getMyPaymentById,
    getAllPayments,
    getPaymentById,
    updatePaymentStatus,
    refundPayment
} = require("../controllers/paymentController");

const adminOnly = authorizeRoles("admin");
const customerOnly = authorizeRoles("customer");

// Customer routes
router.post("/", protect, customerOnly, makePayment);

router.get("/my-payments", protect, customerOnly, getMyPayments);

router.get("/my-payments/:id", protect, customerOnly, getMyPaymentById);

// Admin routes
router.get("/", protect, adminOnly, getAllPayments);

router.get("/:id", protect, adminOnly, getPaymentById);

router.put("/:id/status", protect, adminOnly, updatePaymentStatus);

router.put("/:id/refund", protect, adminOnly, refundPayment);

module.exports = router;
