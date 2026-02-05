import { Router } from "express";
import {
  login,
  getProfile,
  updatePassword,
  logout,
} from "../controllers/authController";
import { verifyToken } from "../config/authMiddleware";
import {
  validateLogin,
  validatePasswordUpdate,
  handleValidationErrors,
} from "../config/validation";

const router = Router();

/**
 * POST /api/auth/login
 * Admin login
 */
router.post("/login", validateLogin, handleValidationErrors, login);

/**
 * GET /api/auth/profile
 * Get current admin profile
 */
router.get("/profile", verifyToken, getProfile);

/**
 * PUT /api/auth/password
 * Update admin password
 */
router.put(
  "/password",
  verifyToken,
  validatePasswordUpdate,
  handleValidationErrors,
  updatePassword,
);

/**
 * POST /api/auth/logout
 * Admin logout
 */
router.post("/logout", verifyToken, logout);

export default router;
