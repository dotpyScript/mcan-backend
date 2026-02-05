import { body, validationResult } from "express-validator";
import { Request, Response, NextFunction } from "express";

/**
 * Validation Middleware to check for errors
 */
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Validation error",
      errors: errors.array(),
    });
    return;
  }
  next();
};

/**
 * Login Validation Rules
 */
export const validateLogin = [
  body("email").isEmail().withMessage("Invalid email"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
];

/**
 * Contact Form Validation Rules
 */
export const validateContact = [
  body("fullName").notEmpty().withMessage("Full name is required"),
  body("email").isEmail().withMessage("Invalid email"),
  body("phone").notEmpty().withMessage("Phone number is required"),
  body("subject").notEmpty().withMessage("Subject is required"),
  body("message")
    .isLength({ min: 10 })
    .withMessage("Message must be at least 10 characters"),
];

/**
 * Donation Validation Rules
 */
export const validateDonation = [
  body("fullName").notEmpty().withMessage("Full name is required"),
  body("email").isEmail().withMessage("Invalid email"),
  body("amount")
    .isFloat({ min: 100 })
    .withMessage("Amount must be at least ₦100"),
  body("paymentMethod")
    .isIn(["bank_transfer", "flutterwave"])
    .withMessage("Invalid payment method"),
];

/**
 * Flutterwave Payment Validation
 */
export const validateFlutterwavePayment = [
  body("fullName").notEmpty().withMessage("Full name is required"),
  body("email").isEmail().withMessage("Invalid email"),
  body("amount")
    .isFloat({ min: 100 })
    .withMessage("Amount must be at least ₦100"),
];

/**
 * Password Update Validation
 */
export const validatePasswordUpdate = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters"),
];
