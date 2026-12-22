
const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
    {
        vehicleName: {
            type: String,
            required: true,
            trim: true
        },

        vehicleType: {
            type: String,
            required: true,
            enum: ["car", "bike", "suv", "van"]
        },

        registrationNumber: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        brand: {
            type: String,
            required: true,
            trim: true
        },

        model: {
            type: String,
            required: true,
            trim: true
        },

        manufacturingYear: {
            type: Number,
            required: true
        },

        fuelType: {
            type: String,
            enum: ["petrol", "diesel", "electric", "hybrid", "cng"],
            required: true
        },

        transmission: {
            type: String,
            enum: ["manual", "automatic"],
            required: true
        },

        seatingCapacity: {
            type: Number,
            required: true,
            min: 1
        },

        pricePerDay: {
            type: Number,
            required: true,
            min: 1
        },

        status: {
            type: String,
            enum: ["available", "booked", "maintenance"],
            default: "available"
        },

        description: {
            type: String,
            trim: true
        },

        imageUrl: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

const Vehicle = mongoose.model("Vehicle", vehicleSchema);

module.exports = Vehicle;
