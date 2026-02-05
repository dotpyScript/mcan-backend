import mongoose, { Document } from 'mongoose';
export interface IDonation extends Document {
    fullName: string;
    email: string;
    phone?: string;
    address?: string;
    amount: number;
    paymentMethod: 'bank_transfer' | 'flutterwave';
    paymentStatus: 'pending' | 'completed' | 'failed';
    flutterwaveReference?: string;
    flutterwavePaymentLink?: string;
    transactionId?: string;
    remarks?: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IDonation, {}, {}, {}, mongoose.Document<unknown, {}, IDonation> & IDonation & {
    _id: mongoose.Types.ObjectId;
}, any>;
export default _default;
//# sourceMappingURL=Donation.d.ts.map