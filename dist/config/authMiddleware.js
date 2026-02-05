"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalVerifyToken = exports.verifyToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
/**
 * Verify JWT Token
 */
const verifyToken = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] ||
            req.cookies?.token;
        if (!token) {
            res.status(401).json({
                success: false,
                message: 'No token provided',
            });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'secret');
        req.user = decoded;
        next();
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};
exports.verifyToken = verifyToken;
/**
 * Optional Token Verification (doesn't fail if no token)
 */
const optionalVerifyToken = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1] ||
            req.cookies?.token;
        if (token) {
            const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'secret');
            req.user = decoded;
        }
        next();
    }
    catch (error) {
        // Don't fail, just continue
        next();
    }
};
exports.optionalVerifyToken = optionalVerifyToken;
//# sourceMappingURL=authMiddleware.js.map