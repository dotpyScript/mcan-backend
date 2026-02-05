import { Request, Response, NextFunction } from "express";
/**
 * Validation Middleware to check for errors
 */
export declare const handleValidationErrors: (
  req: Request,
  res: Response,
  next: NextFunction,
) => void;
/**
 * Login Validation Rules
 */
export declare const validateLogin: import("express-validator").ValidationChain[];
/**
 * Contact Form Validation Rules
 */
export declare const validateContact: import("express-validator").ValidationChain[];
/**
 * Donation Validation Rules
 */
export declare const validateDonation: import("express-validator").ValidationChain[];
/**
 * Flutterwave Payment Validation
 */
export declare const validateFlutterwavePayment: import("express-validator").ValidationChain[];
/**
 * Password Update Validation
 */
export declare const validatePasswordUpdate: import("express-validator").ValidationChain[];
//# sourceMappingURL=validation.d.ts.map
