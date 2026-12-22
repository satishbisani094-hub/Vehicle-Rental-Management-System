
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        // Customer who created the booking
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Vehicle selected by the customer
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vehicle",
            required: true
        },

        // Vehicle pickup date
        pickupDate: {
            type: Date,
            required: true
        },

        // Vehicle return date
        returnDate: {
            type: Date,
            required: true
        },

        // Total rental days
        numberOfDays: {
            type: Number,
            required: true,
            min: 1
        },

        // Price per day saved at booking time
        pricePerDay: {
            type: Number,
            required: true,
            min: 1
        },

        // Total booking amount
        totalAmount: {
            type: Number,
            required: true,
            min: 1
        },

        // Current booking status
        status: {
            type: String,
            enum: [
                "pending",
                "confirmed",
                "cancelled",
                "completed"
            ],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

// Indexes for faster customer and vehicle booking searches
bookingSchema.index({ customer: 1, createdAt: -1 });

bookingSchema.index({
    vehicle: 1,
    pickupDate: 1,
    returnDate: 1,
    status: 1
});

// Create Booking Model
const Booking = mongoose.model("Booking", bookingSchema);

// Export Booking Model
module.exports = Booking;
