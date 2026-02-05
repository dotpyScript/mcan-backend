"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDonationStats = exports.getDonationById = exports.getAllDonations = exports.recordBankTransfer = exports.verifyPaystackPayment = exports.initializePaystackPayment = void 0;
const axios_1 = __importDefault(require("axios"));
const Donation_1 = __importDefault(require("../models/Donation"));
const Transaction_1 = __importDefault(require("../models/Transaction"));
// Helper function to generate unique IDs
const generateTransactionRef = () => {
    return `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
};
/**
 * Initialize Paystack Payment
 */
const initializePaystackPayment = async (req, res) => {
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
        // Initialize Paystack payment
        const paystackConfig = {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                "Content-Type": "application/json",
            },
        };
        const paystackData = {
            email: email,
            amount: Math.round(amount * 100), // Convert to kobo
            reference: reference,
            metadata: {
                fullName: fullName,
                donationType: "MCAN Lodge Project",
            },
        };
        const response = await axios_1.default.post("https://api.paystack.co/transaction/initialize", paystackData, paystackConfig);
        if (!response.data.status) {
            res.status(400).json({
                success: false,
                message: "Failed to initialize payment",
            });
            return;
        }
        // Save donation record
        const donation = new Donation_1.default({
            fullName,
            email,
            amount,
            paymentMethod: "paystack",
            paymentStatus: "pending",
            paystackReference: reference,
            paystackAuthorizationUrl: response.data.data.authorization_url,
        });
        await donation.save();
        res.status(200).json({
            success: true,
            message: "Payment initialized successfully",
            data: {
                authorizationUrl: response.data.data.authorization_url,
                accessCode: response.data.data.access_code,
                reference: reference,
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.initializePaystackPayment = initializePaystackPayment;
/**
 * Verify Paystack Payment
 */
const verifyPaystackPayment = async (req, res) => {
    try {
        const { reference } = req.body;
        if (!reference) {
            res.status(400).json({
                success: false,
                message: "Payment reference is required",
            });
            return;
        }
        // Verify with Paystack
        const paystackConfig = {
            headers: {
                Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            },
        };
        const response = await axios_1.default.get(`https://api.paystack.co/transaction/verify/${reference}`, paystackConfig);
        if (!response.data.status || response.data.data.status !== "success") {
            res.status(400).json({
                success: false,
                message: "Payment verification failed",
            });
            return;
        }
        // Update donation record
        const donation = await Donation_1.default.findOneAndUpdate({ paystackReference: reference }, {
            paymentStatus: "completed",
            transactionId: response.data.data.id.toString(),
        }, { new: true });
        if (!donation) {
            res.status(404).json({
                success: false,
                message: "Donation record not found",
            });
            return;
        }
        // Create transaction record
        const transaction = new Transaction_1.default({
            donationId: donation._id,
            type: "donation",
            amount: donation.amount,
            status: "completed",
            paymentGateway: "paystack",
            reference: generateTransactionRef(),
            gatewayReference: reference,
            metadata: {
                paystackData: response.data.data,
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.verifyPaystackPayment = verifyPaystackPayment;
/**
 * Record Bank Transfer Donation
 */
const recordBankTransfer = async (req, res) => {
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
        const donation = new Donation_1.default({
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
        const transaction = new Transaction_1.default({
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
            message: "Bank transfer donation recorded. Please transfer to the account details provided.",
            data: {
                donationId: donation._id,
                transactionId: donation.transactionId,
                bankAccount: process.env.JAIZ_BANK_ACCOUNT,
                bankName: process.env.JAIZ_BANK_NAME,
                accountName: process.env.JAIZ_ACCOUNT_NAME,
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.recordBankTransfer = recordBankTransfer;
/**
 * Get All Donations (Admin)
 */
const getAllDonations = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const donations = await Donation_1.default.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const total = await Donation_1.default.countDocuments();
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getAllDonations = getAllDonations;
/**
 * Get Donation by ID (Admin)
 */
const getDonationById = async (req, res) => {
    try {
        const { id } = req.params;
        const donation = await Donation_1.default.findById(id);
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getDonationById = getDonationById;
/**
 * Get Donation Statistics (Admin)
 */
const getDonationStats = async (req, res) => {
    try {
        const totalDonations = await Donation_1.default.countDocuments();
        const completedDonations = await Donation_1.default.countDocuments({
            paymentStatus: "completed",
        });
        const pendingDonations = await Donation_1.default.countDocuments({
            paymentStatus: "pending",
        });
        const totalAmount = await Donation_1.default.aggregate([
            { $match: { paymentStatus: "completed" } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);
        const avgDonation = await Donation_1.default.aggregate([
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
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error instanceof Error ? error.message : "Unknown error",
        });
    }
};
exports.getDonationStats = getDonationStats;
//# sourceMappingURL=paymentController.js.map