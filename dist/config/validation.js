"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePasswordUpdate = exports.validateFlutterwavePayment = exports.validateDonation = exports.validateContact = exports.validateLogin = exports.handleValidationErrors = void 0;
const express_validator_1 = require("express-validator");
/**
 * Validation Middleware to check for errors
 */
const handleValidationErrors = (req, res, next) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: errors.array(),
        });
        return;
    }
    next();
};
exports.handleValidationErrors = handleValidationErrors;
/**
 * Login Validation Rules
 */
exports.validateLogin = [
    (0, express_validator_1.body)('email').isEmail().withMessage('Invalid email'),
    (0, express_validator_1.body)('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];
/**
 * Contact Form Validation Rules
 */
exports.validateContact = [
    (0, express_validator_1.body)('fullName').notEmpty().withMessage('Full name is required'),
    (0, express_validator_1.body)('email').isEmail().withMessage('Invalid email'),
    (0, express_validator_1.body)('phone').notEmpty().withMessage('Phone number is required'),
    (0, express_validator_1.body)('subject').notEmpty().withMessage('Subject is required'),
    (0, express_validator_1.body)('message').isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
];
/**
 * Donation Validation Rules
 */
exports.validateDonation = [
    (0, express_validator_1.body)('fullName').notEmpty().withMessage('Full name is required'),
    (0, express_validator_1.body)('email').isEmail().withMessage('Invalid email'),
    (0, express_validator_1.body)('amount')
        .isFloat({ min: 100 })
        .withMessage('Amount must be at least ₦100'),
    (0, express_validator_1.body)('paymentMethod')
        .isIn(['bank_transfer', 'flutterwave'])
        .withMessage('Invalid payment method'),
];
/**
 * Flutterwave Payment Validation
 */
exports.validateFlutterwavePayment = [
    (0, express_validator_1.body)('fullName').notEmpty().withMessage('Full name is required'),
    (0, express_validator_1.body)('email').isEmail().withMessage('Invalid email'),
    (0, express_validator_1.body)('amount')
        .isFloat({ min: 100 })
        .withMessage('Amount must be at least ₦100'),
];
/**
 * Password Update Validation
 */
exports.validatePasswordUpdate = [
    (0, express_validator_1.body)('currentPassword').notEmpty().withMessage('Current password is required'),
    (0, express_validator_1.body)('newPassword')
        .isLength({ min: 8 })
        .withMessage('New password must be at least 8 characters'),
];
//# sourceMappingURL=validation.js.map