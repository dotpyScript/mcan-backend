import mongoose, { Document, Schema } from "mongoose";

export interface ITransaction extends Document {
  donationId?: mongoose.Types.ObjectId;
  type: "donation" | "refund" | "adjustment";
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed" | "refunded";
  paymentGateway: "flutterwave" | "bank_transfer" | "internal";
  reference: string;
  gatewayReference?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    donationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Donation",
    },
    type: {
      type: String,
      enum: ["donation", "refund", "adjustment"],
      default: "donation",
    },
    amount: {
      type: Number,
      required: [true, "Please provide amount"],
      min: [0, "Amount cannot be negative"],
    },
    currency: {
      type: String,
      default: "NGN",
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },
    paymentGateway: {
      type: String,
      enum: ["flutterwave", "bank_transfer", "internal"],
      required: [true, "Please specify payment gateway"],
    },
    reference: {
      type: String,
      required: [true, "Please provide transaction reference"],
      unique: true,
    },
    gatewayReference: String,
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true },
);

// Index for faster queries
transactionSchema.index({ reference: 1 });
transactionSchema.index({ gatewayReference: 1 });
transactionSchema.index({ status: 1, createdAt: -1 });
transactionSchema.index({ donationId: 1 });

export default mongoose.model<ITransaction>("Transaction", transactionSchema);
