import { Router, Request, Response, NextFunction } from "express";
import {
  initializeFlutterwavePayment,
  verifyFlutterwavePayment,
  recordBankTransfer,
  getAllDonations,
  getDonationById,
  getDonationStats,
} from "../controllers/paymentController";
import { verifyToken } from "../config/authMiddleware";
import {
  validateFlutterwavePayment,
  validateDonation,
  handleValidationErrors,
} from "../config/validation";
import { generateFlutterwaveReference } from "../config/utils";

const router = Router();

/**
 * POST /api/payments/flutterwave/initialize
 * Initialize Flutterwave payment
 */
router.post(
  "/flutterwave/initialize",
  validateFlutterwavePayment,
  handleValidationErrors,
  (req: Request, res: Response, next: NextFunction) => {
    // Add reference to body
    req.body.reference = generateFlutterwaveReference();
    next();
  },
  initializeFlutterwavePayment,
);

/**
 * POST /api/payments/flutterwave/verify
 * Verify Flutterwave payment
 */
router.post("/flutterwave/verify", verifyFlutterwavePayment);

/**
 * POST /api/payments/bank-transfer
 * Record bank transfer donation
 */
router.post(
  "/bank-transfer",
  validateDonation,
  handleValidationErrors,
  recordBankTransfer,
);

/**
 * GET /api/payments/donations
 * Get all donations (Admin)
 */
router.get("/donations", verifyToken, getAllDonations);

/**
 * GET /api/payments/donations/:id
 * Get donation by ID (Admin)
 */
router.get("/donations/:id", verifyToken, getDonationById);

/**
 * GET /api/payments/stats
 * Get donation statistics (Admin)
 */
router.get("/stats", verifyToken, getDonationStats);

export default router;
