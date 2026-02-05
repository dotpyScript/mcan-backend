/**
 * Generate unique reference for Paystack
 */
export declare const generatePaystackReference: () => string;
/**
 * Generate transaction reference
 */
export declare const generateTransactionId: () => string;
/**
 * Validate Nigerian Phone Number
 */
export declare const validatePhoneNumber: (phone: string) => boolean;
/**
 * Format amount to kobo (for Paystack)
 */
export declare const formatToKobo: (amount: number) => number;
/**
 * Format amount from kobo
 */
export declare const formatFromKobo: (kobo: number) => number;
/**
 * Check if email is valid
 */
export declare const isValidEmail: (email: string) => boolean;
/**
 * Sanitize user input
 */
export declare const sanitizeInput: (input: string) => string;
//# sourceMappingURL=utils.d.ts.map