import mongoose, { Document } from "mongoose";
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
declare const _default: mongoose.Model<
  ITransaction,
  {},
  {},
  {},
  mongoose.Document<unknown, {}, ITransaction> &
    ITransaction & {
      _id: mongoose.Types.ObjectId;
    },
  any
>;
export default _default;
//# sourceMappingURL=Transaction.d.ts.map
