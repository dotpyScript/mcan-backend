import mongoose, { Document } from 'mongoose';
export interface IContact extends Document {
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    read: boolean;
    responded: boolean;
    response?: string;
    respondedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}
declare const _default: mongoose.Model<IContact, {}, {}, {}, mongoose.Document<unknown, {}, IContact> & IContact & {
    _id: mongoose.Types.ObjectId;
}, any>;
export default _default;
//# sourceMappingURL=Contact.d.ts.map