import { Request, Response } from "express";
import axios from "axios";
import Donation from "../models/Donation";
import Transaction from "../models/Transaction";

interface AuthRequest extends Request {
  user?: any;
}

// Helper function to generate unique IDs
const generateTransactionRef = (): string => {
  return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
};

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
export const initializeFlutterwavePayment = async (
  req: Request<{}, {}, FlutterwaveInitializeBody>,
  res: Response,
): Promise<void> => {
  try {
    const { fullName, email, amount, reference } = req.body;

    // Validate input
    if (!fullName || !email || !amount) {
      res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
      return;
    }

    if (amount < 100) {
      res.status(400).json({
        success: false,
        message: "Minimum donation is ₦100",
      });
      return;
    }

    // Initialize Flutterwave payment
    const flutterwaveConfig = {
      headers: {
        Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    };

    const flutterwaveData = {
      tx_ref: reference,
      amount: amount,
      currency: "NGN",
      customer: {
        email: email,
        name: fullName,
      },
      customizations: {
        title: "MCAN Lodge Project Donation",
        description: "Donation for MCAN Lodge Project",
      },
    };

    const response = await axios.post(
      "https://api.flutterwave.com/v3/payments",
      flutterwaveData,
      flutterwaveConfig,
    );

    if (response.data.status !== "success") {
      res.status(400).json({
        success: false,
        message: "Failed to initialize payment",
      });
      return;
    }

    // Save donation record
    const donation = new Donation({
      fullName,
      email,
      amount,
      paymentMethod: "flutterwave",
      paymentStatus: "pending",
      flutterwaveReference: reference,
      flutterwavePaymentLink: response.data.data.link,
    });

    await donation.save();

    res.status(200).json({
      success: true,
      message: "Payment initialized successfully",
      data: {
        paymentLink: response.data.data.link,
        reference: reference,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Verify Flutterwave Payment
 */
export const verifyFlutterwavePayment = async (
  req: Request<{}, {}, { reference: string }>,
  res: Response,
): Promise<void> => {
  try {
    const { reference } = req.body;

    if (!reference) {
      res.status(400).json({
        success: false,
        message: "Payment reference is required",
      });
      return;
    }

    // Verify with Flutterwave
    const flutterwaveConfig = {
      headers: {
        Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
      },
    };

    const response = await axios.get(
      `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${reference}`,
      flutterwaveConfig,
    );

    if (
      response.data.status !== "success" ||
      response.data.data.status !== "successful"
    ) {
      res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
      return;
    }

    // Update donation record
    const donation = await Donation.findOneAndUpdate(
      { flutterwaveReference: reference },
      {
        paymentStatus: "completed",
        transactionId: response.data.data.id.toString(),
      },
      { new: true },
    );

    if (!donation) {
      res.status(404).json({
        success: false,
        message: "Donation record not found",
      });
      return;
    }

    // Create transaction record
    const transaction = new Transaction({
      donationId: donation._id,
      type: "donation",
      amount: donation.amount,
      status: "completed",
      paymentGateway: "flutterwave",
      reference: generateTransactionRef(),
      gatewayReference: reference,
      metadata: {
        flutterwaveData: response.data.data,
      },
    });

    await transaction.save();

    res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      data: {
        transactionId: donation.transactionId,
        amount: donation.amount,
        email: donation.email,
        fullName: donation.fullName,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Record Bank Transfer Donation
 */
export const recordBankTransfer = async (
  req: Request<{}, {}, DonationBody>,
  res: Response,
): Promise<void> => {
  try {
    const { fullName, email, phone, address, amount, remarks } = req.body;

    // Validate input
    if (!fullName || !email || !amount) {
      res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
      return;
    }

    // Create donation record
    const donation = new Donation({
      fullName,
      email,
      phone,
      address,
      amount,
      paymentMethod: "bank_transfer",
      paymentStatus: "pending", // Pending verification from bank
      transactionId: `BANK-${Date.now()}`,
      remarks,
    });

    await donation.save();

    // Create transaction record
    const transaction = new Transaction({
      donationId: donation._id,
      type: "donation",
      amount,
      status: "pending",
      paymentGateway: "bank_transfer",
      reference: generateTransactionRef(),
      metadata: {
        bankAccount: process.env.JAIZ_BANK_ACCOUNT,
        bankName: process.env.JAIZ_BANK_NAME,
      },
    });

    await transaction.save();

    res.status(201).json({
      success: true,
      message:
        "Bank transfer donation recorded. Please transfer to the account details provided.",
      data: {
        donationId: donation._id,
        transactionId: donation.transactionId,
        bankAccount: process.env.JAIZ_BANK_ACCOUNT,
        bankName: process.env.JAIZ_BANK_NAME,
        accountName: process.env.JAIZ_ACCOUNT_NAME,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Get All Donations (Admin)
 */
export const getAllDonations = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const donations = await Donation.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Donation.countDocuments();

    res.status(200).json({
      success: true,
      data: donations,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Get Donation by ID (Admin)
 */
export const getDonationById = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    const donation = await Donation.findById(id);

    if (!donation) {
      res.status(404).json({
        success: false,
        message: "Donation not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: donation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Get Donation Statistics (Admin)
 */
export const getDonationStats = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const totalDonations = await Donation.countDocuments();
    const completedDonations = await Donation.countDocuments({
      paymentStatus: "completed",
    });
    const pendingDonations = await Donation.countDocuments({
      paymentStatus: "pending",
    });

    const totalAmount = await Donation.aggregate([
      { $match: { paymentStatus: "completed" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const avgDonation = await Donation.aggregate([
      { $match: { paymentStatus: "completed" } },
      { $group: { _id: null, avg: { $avg: "$amount" } } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalDonations,
        completedDonations,
        pendingDonations,
        failedDonations: totalDonations - completedDonations - pendingDonations,
        totalAmount: totalAmount[0]?.total || 0,
        averageAmount: avgDonation[0]?.avg || 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
