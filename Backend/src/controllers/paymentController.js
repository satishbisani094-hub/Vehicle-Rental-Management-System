
const mongoose = require("mongoose");
const crypto = require("node:crypto");

const Payment = require("../models/Payment");
const Booking = require("../models/Booking");

// ==========================================
// HELPER: GET CUSTOMER ID
// ==========================================
const getCustomerId = (req) => {
    if (!req.user) return null;

    return req.user.id || req.user._id;
};

const isValidCustomer = (customerId) => {
    return customerId && mongoose.isValidObjectId(customerId);
};

// ==========================================
// 1. CUSTOMER MAKES A PAYMENT
// ==========================================
const makePayment = async (req, res) => {
    try {
        const { bookingId, paymentMethod } = req.body || {};
        const customerId = getCustomerId(req);

        if (!isValidCustomer(customerId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid customer authentication"
            });
        }

        // Validate required fields
        if (!bookingId || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "Booking ID and payment method are required"
            });
        }

        // Validate booking ID
        if (!mongoose.isValidObjectId(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        // Validate payment method
        const allowedMethods = [
            "upi",
            "credit_card",
            "debit_card",
            "net_banking"
        ];

        if (
            typeof paymentMethod !== "string" ||
            !allowedMethods.includes(paymentMethod)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        // Find booking belonging to logged-in customer
        const booking = await Booking.findOne({
            _id: bookingId,
            customer: customerId
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Only confirmed bookings can be paid
        if (booking.status !== "confirmed") {
            return res.status(400).json({
                success: false,
                message: "Payment is allowed only for confirmed bookings"
            });
        }

        // Validate booking amount
        if (
            typeof booking.totalAmount !== "number" ||
            !Number.isFinite(booking.totalAmount) ||
            booking.totalAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking payment amount"
            });
        }

        // Prevent duplicate successful payments
        const existingPayment = await Payment.findOne({
            booking: booking._id,
            customer: customerId,
            status: "successful"
        });

        if (existingPayment) {
            return res.status(409).json({
                success: false,
                message: "Payment has already been completed for this booking"
            });
        }

        // Generate unique transaction ID
        const transactionId =
            "TXN-" + crypto.randomUUID().replace(/-/g, "").toUpperCase();

        // Create simulated payment
        const payment = await Payment.create({
            customer: customerId,
            booking: booking._id,
            amount: booking.totalAmount,
            paymentMethod,
            transactionId,
            status: "successful"
        });

        return res.status(201).json({
            success: true,
            message: "Simulated payment successful",
            payment
        });

    } catch (error) {
        console.error("Payment Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Duplicate payment or transaction record"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to process payment"
        });
    }
};

// ==========================================
// 2. CUSTOMER VIEWS PAYMENT HISTORY
// ==========================================
const getMyPayments = async (req, res) => {
    try {
        const customerId = getCustomerId(req);

        if (!isValidCustomer(customerId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid customer authentication"
            });
        }

        const payments = await Payment.find({
            customer: customerId
        })
            .populate("booking")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {
        console.error("Payment History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch payment history"
        });
    }
};

// ==========================================
// 3. CUSTOMER VIEWS ONE OF THEIR PAYMENTS
// ==========================================
const getMyPaymentById = async (req, res) => {
    try {
        const customerId = getCustomerId(req);
        const { id } = req.params;

        if (!isValidCustomer(customerId)) {
            return res.status(401).json({
                success: false,
                message: "Invalid customer authentication"
            });
        }

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment ID"
            });
        }

        // Customer can access only their own payment
        const payment = await Payment.findOne({
            _id: id,
            customer: customerId
        }).populate("booking");

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        return res.status(200).json({
            success: true,
            payment
        });

    } catch (error) {
        console.error("Get Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch payment"
        });
    }
};

// ==========================================
// 4. ADMIN VIEWS ALL PAYMENTS
// ==========================================
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("customer", "name email")
            .populate("booking")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {
        console.error("Get All Payments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch payments"
        });
    }
};

// ==========================================
// 5. ADMIN VIEWS PAYMENT BY ID
// ==========================================
const getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment ID"
            });
        }

        const payment = await Payment.findById(id)
            .populate("customer", "name email")
            .populate("booking");

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        return res.status(200).json({
            success: true,
            payment
        });

    } catch (error) {
        console.error("Get Payment By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch payment"
        });
    }
};

// ==========================================
// 6. ADMIN UPDATES PAYMENT STATUS
// ==========================================
const updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment ID"
            });
        }

        const allowedStatuses = [
            "pending",
            "successful",
            "failed"
        ];

        if (
            typeof status !== "string" ||
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        const payment = await Payment.findById(id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        if (payment.status === "refunded") {
            return res.status(400).json({
                success: false,
                message: "Refunded payment status cannot be changed"
            });
        }

        payment.status = status;

        await payment.save();

        return res.status(200).json({
            success: true,
            message: "Payment status updated successfully",
            payment
        });

    } catch (error) {
        console.error("Update Payment Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update payment status"
        });
    }
};

// ==========================================
// 7. ADMIN PROCESSES A REFUND
// ==========================================
const refundPayment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment ID"
            });
        }

        // Atomically refund only a successful payment.
        // This prevents two simultaneous refund requests
        // from both processing the same payment.
        const payment = await Payment.findOneAndUpdate(
            {
                _id: id,
                status: "successful"
            },
            {
                $set: {
                    status: "refunded",
                    refundDate: new Date()
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!payment) {
            const existingPayment = await Payment.findById(id);

            if (!existingPayment) {
                return res.status(404).json({
                    success: false,
                    message: "Payment not found"
                });
            }

            return res.status(400).json({
                success: false,
                message: existingPayment.status === "refunded"
                    ? "Payment has already been refunded"
                    : "Only successful payments can be refunded"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Simulated refund processed successfully",
            payment
        });

    } catch (error) {
        console.error("Refund Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process refund"
        });
    }
};

// ==========================================
// EXPORT ALL PAYMENT CONTROLLERS
// ==========================================
module.exports = {
    makePayment,
    getMyPayments,
    getMyPaymentById,
    getAllPayments,
    getPaymentById,
    updatePaymentStatus,
    refundPayment
};
