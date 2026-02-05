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
const contactSchema = new mongoose_1.Schema({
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
        required: [true, 'Please provide phone number'],
        trim: true,
    },
    subject: {
        type: String,
        required: [true, 'Please provide subject'],
        trim: true,
    },
    message: {
        type: String,
        required: [true, 'Please provide message'],
        trim: true,
    },
    read: {
        type: Boolean,
        default: false,
    },
    responded: {
        type: Boolean,
        default: false,
    },
    response: {
        type: String,
        default: null,
    },
    respondedAt: {
        type: Date,
        default: null,
    },
}, { timestamps: true });
// Index for faster queries
contactSchema.index({ email: 1, createdAt: -1 });
contactSchema.index({ read: 1 });
contactSchema.index({ responded: 1 });
exports.default = mongoose_1.default.model('Contact', contactSchema);
//# sourceMappingURL=Contact.js.map