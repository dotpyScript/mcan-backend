import { Router, Request, Response, NextFunction } from "express";
import {
  initializePaystackPayment,
  verifyPaystackPayment,
  recordBankTransfer,
  getAllDonations,
  getDonationById,
  getDonationStats,
} from "../controllers/paymentController";
import { verifyToken } from "../config/authMiddleware";
import {
  validatePaystackPayment,
  validateDonation,
  handleValidationErrors,
} from "../config/validation";
import { generatePaystackReference } from "../config/utils";

const router = Router();

/**
 * POST /api/payments/paystack/initialize
 * Initialize Paystack payment
 */
router.post(
  "/paystack/initialize",
  validatePaystackPayment,
  handleValidationErrors,
  (req: Request, res: Response, next: NextFunction) => {
    // Add reference to body
    req.body.reference = generatePaystackReference();
    next();
  },
  initializePaystackPayment,
);

/**
 * POST /api/payments/paystack/verify
 * Verify Paystack payment
 */
router.post("/paystack/verify", verifyPaystackPayment);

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
