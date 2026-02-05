import { Request, Response } from "express";
interface AuthRequest extends Request {
  user?: any;
}
interface DonationBody {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  amount: number;
  paymentMethod: "bank_transfer" | "flutterwave";
  remarks?: string;
}
interface FlutterwaveInitializeBody extends DonationBody {
  reference: string;
}
/**
 * Initialize Flutterwave Payment
 */
export declare const initializeFlutterwavePayment: (
  req: Request<{}, {}, FlutterwaveInitializeBody>,
  res: Response,
) => Promise<void>;
/**
 * Verify Flutterwave Payment
 */
export declare const verifyFlutterwavePayment: (
  req: Request<
    {},
    {},
    {
      reference: string;
    }
  >,
  res: Response,
) => Promise<void>;
/**
 * Record Bank Transfer Donation
 */
export declare const recordBankTransfer: (
  req: Request<{}, {}, DonationBody>,
  res: Response,
) => Promise<void>;
/**
 * Get All Donations (Admin)
 */
export declare const getAllDonations: (
  req: AuthRequest,
  res: Response,
) => Promise<void>;
/**
 * Get Donation by ID (Admin)
 */
export declare const getDonationById: (
  req: AuthRequest,
  res: Response,
) => Promise<void>;
/**
 * Get Donation Statistics (Admin)
 */
export declare const getDonationStats: (
  req: AuthRequest,
  res: Response,
) => Promise<void>;
export {};
//# sourceMappingURL=paymentController.d.ts.map
