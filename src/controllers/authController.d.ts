import { Request, Response } from 'express';
interface LoginRequestBody {
    email: string;
    password: string;
}
interface AuthRequest extends Request {
    user?: any;
}
/**
 * Admin Login
 */
export declare const login: (req: Request<{}, {}, LoginRequestBody>, res: Response) => Promise<void>;
/**
 * Get Current Admin Profile
 */
export declare const getProfile: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update Admin Password
 */
export declare const updatePassword: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Logout (Token invalidation happens on frontend)
 */
export declare const logout: (req: AuthRequest, res: Response) => void;
export {};
//# sourceMappingURL=authController.d.ts.map