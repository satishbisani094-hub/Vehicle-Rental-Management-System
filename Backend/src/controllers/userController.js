
const mongoose = require("mongoose");
const User = require("../models/User");

// =====================================
// 1. Get logged-in user's profile
// =====================================
const getMyProfile = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;

        const user = await User.findById(userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile",
            error: error.message
        });
    }
};


// =====================================
// 2. Update logged-in user's profile
// =====================================
const updateMyProfile = async (req, res) => {
    try {
        const userId = req.user.id || req.user._id;
        const { name, phone } = req.body;

        const updateData = {};

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty"
                });
            }

            updateData.name = name.trim();
        }

        if (phone !== undefined) {
            updateData.phone = phone;
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide name or phone to update"
            });
        }

        const user = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to update profile",
            error: error.message
        });
    }
};


// =====================================
// 3. Admin views all users
// =====================================
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch users",
            error: error.message
        });
    }
};


// =====================================
// 4. Admin views a user by ID
// =====================================
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(id).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch user",
            error: error.message
        });
    }
};


// =====================================
// 5. Admin updates user by ID
// =====================================
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, role } = req.body;

        // Validate MongoDB ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        // Find user
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Validate name
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty"
                });
            }

            user.name = name.trim();
        }

        // Update phone
        if (phone !== undefined) {
            user.phone = phone;
        }

        // Validate role
        if (role !== undefined) {
            if (!["admin", "customer"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user role"
                });
            }

            user.role = role;
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "User updated successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to update user",
            error: error.message
        });
    }
};


// =====================================
// 6. Admin deletes a user
// =====================================
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const user = await User.findByIdAndDelete(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to delete user",
            error: error.message
        });
    }
};


// =====================================
// EXPORT ALL CONTROLLER FUNCTIONS
// =====================================
module.exports = {
    getMyProfile,
    updateMyProfile,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};
