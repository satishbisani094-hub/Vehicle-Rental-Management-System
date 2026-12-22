
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const resetAdminPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("Database:", mongoose.connection.name);

        const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
        const newPassword = process.env.ADMIN_PASSWORD;

        if (!newPassword) {
            throw new Error("ADMIN_PASSWORD is missing in .env");
        }

        const admin = await User.findOne({ email }).select("+password");

        if (!admin) {
            throw new Error("Admin account not found");
        }

        if (admin.role !== "admin") {
            throw new Error("The account is not an admin");
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        admin.password = hashedPassword;
        await admin.save();

        const verified = await bcrypt.compare(
            newPassword,
            admin.password
        );

        console.log("Admin password updated:", true);
        console.log("Password verification:", verified);

    } catch (error) {
        console.error("Password Reset Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

resetAdminPassword();
