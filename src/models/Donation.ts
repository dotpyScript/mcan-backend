import mongoose, { Document, Schema } from "mongoose";

export interface IDonation extends Document {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  amount: number;
  paymentMethod: "bank_transfer" | "flutterwave";
  paymentStatus: "pending" | "completed" | "failed";
  flutterwaveReference?: string;
  flutterwavePaymentLink?: string;
  transactionId?: string;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
}

const donationSchema = new Schema<IDonation>(
  {
    fullName: {
      type: String,
      required: [true, "Please provide full name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide email"],
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email",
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
      required: [true, "Please provide donation amount"],
      min: [100, "Minimum donation is ₦100"],
    },
    paymentMethod: {
      type: String,
      enum: ["bank_transfer", "flutterwave"],
      required: [true, "Please specify payment method"],
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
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
  },
  { timestamps: true },
);

// Index for faster queries
donationSchema.index({ email: 1, createdAt: -1 });
donationSchema.index({ paymentStatus: 1 });
donationSchema.index({ flutterwaveReference: 1 });

export default mongoose.model<IDonation>("Donation", donationSchema);
