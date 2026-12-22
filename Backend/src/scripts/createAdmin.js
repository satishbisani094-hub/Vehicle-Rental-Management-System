
const dns = require("node:dns");

// Use the DNS configuration that fixed your Atlas connection
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const createAdmin = async () => {
    try {
        // Read Admin details from environment variables
        const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

        if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
            throw new Error("Admin details are missing");
        }

        // Connect to MongoDB Atlas
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Connected Successfully!");

        // Check whether Admin email already exists
        const existingAdmin = await User.findOne({
            email: ADMIN_EMAIL.toLowerCase()
        });

        if (existingAdmin) {
            console.log("This email is already registered.");
            console.log("No existing account was changed.");
            return;
        }

        // Hash Admin password
        const hashedPassword = await bcrypt.hash(
            ADMIN_PASSWORD,
            10
        );

        // Create Admin account
        const admin = await User.create({
            name: ADMIN_NAME,
            email: ADMIN_EMAIL,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Admin Account Created Successfully!");
        console.log("Admin ID:", admin._id);
        console.log("Admin Email:", admin.email);
        console.log("Admin Role:", admin.role);
        console.log("Password: Stored as bcrypt hash");

    } catch (error) {
        console.error("Admin Creation Error:", error.message);
    } finally {
        await mongoose.disconnect();
        console.log("MongoDB Disconnected");
    }
};

createAdmin();
