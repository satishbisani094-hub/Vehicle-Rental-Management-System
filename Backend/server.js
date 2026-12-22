const dns = require("node:dns");

// Configure DNS servers for MongoDB Atlas
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Load environment variables
require("dotenv").config();


const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const userRoutes = require("./src/routes/userRoutes");
const authRoutes = require("./src/routes/authRoutes");
const vehicleRoutes = require("./src/routes/vehicleRoutes");
const bookingRoutes = require("./src/routes/bookingRoutes");
const rentalRoutes = require("./src/routes/rentalRoutes");
const paymentRoutes = require("./src/routes/paymentRoutes");
const errorMiddleware = require("./src/middleware/errorMiddleware");
const app = express();





app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

app.use("/api/vehicles", vehicleRoutes);

app.use("/api/bookings", bookingRoutes);

app.use("/api/rentals", rentalRoutes);

app.use("/api/payments", paymentRoutes);

app.use("/api/users", userRoutes);

// Global error middleware (keep this after all routes)
app.use(errorMiddleware);

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Vehicle Rental Management System API is running"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
