/**
 * Generate unique reference for Flutterwave
 */
export const generateFlutterwaveReference = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `MCAN-${timestamp}-${random}`.toUpperCase();
};

/**
 * Generate transaction reference
 */
export const generateTransactionId = (): string => {
  return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
};

/**
 * Validate Nigerian Phone Number
 */
export const validatePhoneNumber = (phone: string): boolean => {
  const nigerianPhoneRegex = /^(\+234|0)[0-9]{10}$/;
  return nigerianPhoneRegex.test(phone.replace(/\s/g, ''));
};

/**
 * Format amount to NGN (for Flutterwave)
 */
export const formatToKobo = (amount: number): number => {
  return Math.round(amount * 100);
};

/**
 * Format amount from kobo
 */
export const formatFromKobo = (kobo: number): number => {
  return kobo / 100;
};

/**
 * Check if email is valid
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Sanitize user input
 */
export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '');
};
