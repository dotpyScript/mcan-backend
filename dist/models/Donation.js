"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const donationSchema = new mongoose_1.Schema({
    fullName: {
        type: String,
        required: [true, 'Please provide full name'],
        trim: true,
    },
    email: {
        type: String,
        required: [true, 'Please provide email'],
        lowercase: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please provide a valid email',
        ],
    },
    phone: {
        type: String,
        trim: true,
    },
    address: {
        type: String,
        trim: true,
    },
    amount: {
        type: Number,
        required: [true, 'Please provide donation amount'],
        min: [100, 'Minimum donation is ₦100'],
    },
    paymentMethod: {
        type: String,
        enum: ['bank_transfer', 'flutterwave'],
        required: [true, 'Please specify payment method'],
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending',
    },
    flutterwaveReference: {
        type: String,
        unique: true,
        sparse: true,
    },
    flutterwavePaymentLink: String,
    transactionId: {
        type: String,
        unique: true,
        sparse: true,
    },
    remarks: {
        type: String,
        trim: true,
    },
}, { timestamps: true });
// Index for faster queries
donationSchema.index({ email: 1, createdAt: -1 });
donationSchema.index({ paymentStatus: 1 });
donationSchema.index({ flutterwaveReference: 1 });
exports.default = mongoose_1.default.model('Donation', donationSchema);
//# sourceMappingURL=Donation.js.map