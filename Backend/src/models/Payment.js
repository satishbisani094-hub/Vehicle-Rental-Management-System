
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        // Customer who made the payment
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Booking associated with this payment
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true
        },

        // Amount paid
        amount: {
            type: Number,
            required: true,
            min: 1
        },

        // Payment method
        paymentMethod: {
            type: String,
            enum: ["upi", "credit_card", "debit_card", "net_banking"],
            required: true
        },

        // Unique transaction ID
        transactionId: {
            type: String,
            required: true,
            unique: true
        },

        // Payment status
        status: {
            type: String,
            enum: ["pending", "successful", "failed", "refunded"],
            default: "successful"
        },

        // Payment date
        paymentDate: {
            type: Date,
            default: Date.now
        },

        // Refund date
        refundDate: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Indexes for faster searches
paymentSchema.index({ customer: 1, createdAt: -1 });
paymentSchema.index({ booking: 1 });

module.exports = mongoose.model("Payment", paymentSchema);
