"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const paymentController_1 = require("../controllers/paymentController");
const authMiddleware_1 = require("../config/authMiddleware");
const validation_1 = require("../config/validation");
const utils_1 = require("../config/utils");
const router = (0, express_1.Router)();
/**
 * POST /api/payments/flutterwave/initialize
 * Initialize Flutterwave payment
 */
router.post(
  "/flutterwave/initialize",
  validation_1.validateFlutterwavePayment,
  validation_1.handleValidationErrors,
  (req, res, next) => {
    // Add reference to body
    req.body.reference = (0, utils_1.generateFlutterwaveReference)();
    next();
  },
  paymentController_1.initializeFlutterwavePayment,
);
/**
 * POST /api/payments/flutterwave/verify
 * Verify Flutterwave payment
 */
router.post(
  "/flutterwave/verify",
  paymentController_1.verifyFlutterwavePayment,
);
/**
 * POST /api/payments/bank-transfer
 * Record bank transfer donation
 */
router.post(
  "/bank-transfer",
  validation_1.validateDonation,
  validation_1.handleValidationErrors,
  paymentController_1.recordBankTransfer,
);
/**
 * GET /api/payments/donations
 * Get all donations (Admin)
 */
router.get(
  "/donations",
  authMiddleware_1.verifyToken,
  paymentController_1.getAllDonations,
);
/**
 * GET /api/payments/donations/:id
 * Get donation by ID (Admin)
 */
router.get(
  "/donations/:id",
  authMiddleware_1.verifyToken,
  paymentController_1.getDonationById,
);
/**
 * GET /api/payments/stats
 * Get donation statistics (Admin)
 */
router.get(
  "/stats",
  authMiddleware_1.verifyToken,
  paymentController_1.getDonationStats,
);
exports.default = router;
//# sourceMappingURL=paymentRoutes.js.map
