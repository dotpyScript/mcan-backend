"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.updatePassword = exports.getProfile = exports.login = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const Admin_1 = __importDefault(require("../models/Admin"));
// Generate JWT Token
const generateToken = (id) => {
    const secret = process.env.JWT_SECRET || "secret";
    const expiresIn = process.env.JWT_EXPIRE || "7d";
    const options = { expiresIn: expiresIn };
    return jsonwebtoken_1.default.sign({ id }, secret, options);
};
/**
 * Admin Login
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // Validate input
        if (!email || !password) {
            res.status(400).json({
                success: false,
                message: "Please provide email and password",
            });
            return;
        }
        // Find admin and include password field
        const admin = await Admin_1.default.findOne({ email }).select("+password");
        if (!admin) {
            res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
            return;
        }
        // Compare password
        const isPasswordValid = await admin.comparePassword(password);
        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                message: "Invalid credentials",
            });
            return;
        }
        // Check if admin is active
        if (!admin.isActive) {
            res.status(403).json({
                success: false,
                message: "Admin account is inactive",
            });
            return;
        }
        // Update last login
        admin.lastLogin = new Date();
        await admin.save();
        // Generate token
        const token = generateToken(admin._id.toString());
        // Return response
        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            admin: {
                id: admin._id,
                email: admin.email,
                fullName: admin.fullName,
                role: admin.role,
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.login = login;
/**
 * Get Current Admin Profile
 */
const getProfile = async (req, res) => {
    try {
        const admin = await Admin_1.default.findById(req.user?.id);
        if (!admin) {
            res.status(404).json({
                success: false,
                message: "Admin not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: admin,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getProfile = getProfile;
/**
 * Update Admin Password
 */
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            res.status(400).json({
                success: false,
                message: "Please provide current and new password",
            });
            return;
        }
        // Get admin with password field
        const admin = await Admin_1.default.findById(req.user?.id).select("+password");
        if (!admin) {
            res.status(404).json({
                success: false,
                message: "Admin not found",
            });
            return;
        }
        // Verify current password
        const isPasswordValid = await admin.comparePassword(currentPassword);
        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                message: "Current password is incorrect",
            });
            return;
        }
        // Update password
        admin.password = newPassword;
        await admin.save();
        res.status(200).json({
            success: true,
            message: "Password updated successfully",
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.updatePassword = updatePassword;
/**
 * Logout (Token invalidation happens on frontend)
 */
const logout = (req, res) => {
    res.status(200).json({
        success: true,
        message: "Logout successful",
    });
};
exports.logout = logout;
//# sourceMappingURL=authController.js.map