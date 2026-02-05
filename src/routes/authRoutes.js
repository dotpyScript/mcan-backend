"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const authMiddleware_1 = require("../config/authMiddleware");
const validation_1 = require("../config/validation");
const router = (0, express_1.Router)();
/**
 * POST /api/auth/login
 * Admin login
 */
router.post('/login', validation_1.validateLogin, validation_1.handleValidationErrors, authController_1.login);
/**
 * GET /api/auth/profile
 * Get current admin profile
 */
router.get('/profile', authMiddleware_1.verifyToken, authController_1.getProfile);
/**
 * PUT /api/auth/password
 * Update admin password
 */
router.put('/password', authMiddleware_1.verifyToken, validation_1.validatePasswordUpdate, validation_1.handleValidationErrors, authController_1.updatePassword);
/**
 * POST /api/auth/logout
 * Admin logout
 */
router.post('/logout', authMiddleware_1.verifyToken, authController_1.logout);
exports.default = router;
//# sourceMappingURL=authRoutes.js.map