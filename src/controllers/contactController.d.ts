import { Request, Response } from 'express';
interface AuthRequest extends Request {
    user?: any;
}
interface ContactBody {
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
}
/**
 * Submit Contact Form
 */
export declare const submitContact: (req: Request<{}, {}, ContactBody>, res: Response) => Promise<void>;
/**
 * Get All Contact Messages (Admin)
 */
export declare const getAllMessages: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get Message by ID (Admin)
 */
export declare const getMessageById: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Respond to Contact Message (Admin)
 */
export declare const respondToMessage: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Delete Message (Admin)
 */
export declare const deleteMessage: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get Contact Statistics (Admin)
 */
export declare const getContactStats: (req: AuthRequest, res: Response) => Promise<void>;
export {};
//# sourceMappingURL=contactController.d.ts.map