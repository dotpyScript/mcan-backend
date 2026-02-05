import { Request, Response, NextFunction } from 'express';
export interface AuthRequest extends Request {
    user?: any;
}
/**
 * Verify JWT Token
 */
export declare const verifyToken: (req: AuthRequest, res: Response, next: NextFunction) => void;
/**
 * Optional Token Verification (doesn't fail if no token)
 */
export declare const optionalVerifyToken: (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=authMiddleware.d.ts.map