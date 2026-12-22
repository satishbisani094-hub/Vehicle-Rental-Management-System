
const mongoose = require("mongoose");

const rentalSchema = new mongoose.Schema(
    {
        // Original booking
        booking: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Booking",
            required: true,
            unique: true
        },

        // Customer who rented the vehicle
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Rented vehicle
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vehicle",
            required: true
        },

        // Actual date and time vehicle was collected
        actualPickupDate: {
            type: Date,
            required: true,
            default: Date.now
        },

        // Expected return date from booking
        expectedReturnDate: {
            type: Date,
            required: true
        },

        // Actual date and time vehicle was returned
        actualReturnDate: {
            type: Date,
            default: null
        },

        // Original booking amount
        rentalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        // Additional amount for late return
        lateFee: {
            type: Number,
            default: 0,
            min: 0
        },

        // Final amount including late fee
        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        // Current rental status
        status: {
            type: String,
            enum: ["ongoing", "completed"],
            default: "ongoing"
        }
    },
    {
        timestamps: true
    }
);

// One rental can be created for each booking only
rentalSchema.index({ customer: 1, createdAt: -1 });

const Rental = mongoose.model("Rental", rentalSchema);

module.exports = Rental;
