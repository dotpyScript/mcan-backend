"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeInput = exports.isValidEmail = exports.formatFromKobo = exports.formatToKobo = exports.validatePhoneNumber = exports.generateTransactionId = exports.generateFlutterwaveReference = void 0;
/**
 * Generate unique reference for Flutterwave
 */
const generateFlutterwaveReference = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `MCAN-${timestamp}-${random}`.toUpperCase();
};
exports.generateFlutterwaveReference = generateFlutterwaveReference;
/**
 * Generate transaction reference
 */
const generateTransactionId = () => {
    return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
};
exports.generateTransactionId = generateTransactionId;
/**
 * Validate Nigerian Phone Number
 */
const validatePhoneNumber = (phone) => {
    const nigerianPhoneRegex = /^(\+234|0)[0-9]{10}$/;
    return nigerianPhoneRegex.test(phone.replace(/\s/g, ''));
};
exports.validatePhoneNumber = validatePhoneNumber;
/**
 * Format amount to NGN (for Flutterwave)
 */
const formatToKobo = (amount) => {
    return Math.round(amount * 100);
};
exports.formatToKobo = formatToKobo;
/**
 * Format amount from kobo
 */
const formatFromKobo = (kobo) => {
    return kobo / 100;
};
exports.formatFromKobo = formatFromKobo;
/**
 * Check if email is valid
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};
exports.isValidEmail = isValidEmail;
/**
 * Sanitize user input
 */
const sanitizeInput = (input) => {
    return input.trim().replace(/[<>]/g, '');
};
exports.sanitizeInput = sanitizeInput;
//# sourceMappingURL=utils.js.map