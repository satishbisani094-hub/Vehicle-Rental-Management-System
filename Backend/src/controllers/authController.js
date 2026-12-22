
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// =====================================
// REGISTER CUSTOMER
// =====================================
const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        if (
            !name ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone,
            role: "customer"
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// =====================================
// LOGIN CUSTOMER / ADMIN
// =====================================
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        console.log("\n========== LOGIN DEBUG ==========");
        console.log("Database:", User.db.name);
        console.log("Email searched:", normalizedEmail);
        console.log("User found:", !!user);

        if (!user) {
            console.log("Result: User not found");
            console.log("=================================\n");

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        console.log("User role:", user.role);
        console.log("Password hash loaded:", !!user.password);

        if (!user.password) {
            return res.status(500).json({
                success: false,
                message: "Account password configuration error"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        console.log("Password verification:", isPasswordValid);
        console.log("=================================\n");

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during login"
        });
    }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================
module.exports = {
    registerUser,
    loginUser
};
