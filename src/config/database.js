"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupDBEvents = exports.disconnectDB = exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
/**
 * Connect to MongoDB
 */
const connectDB = async () => {
    try {
        const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mcan-backend';
        const conn = await mongoose_1.default.connect(mongoURI, {
            maxPoolSize: 10,
            minPoolSize: 5,
        });
        console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    }
    catch (error) {
        console.error('❌ MongoDB connection error:', error);
        process.exit(1);
    }
};
exports.connectDB = connectDB;
/**
 * Disconnect from MongoDB
 */
const disconnectDB = async () => {
    try {
        await mongoose_1.default.disconnect();
        console.log('✅ MongoDB disconnected');
    }
    catch (error) {
        console.error('❌ MongoDB disconnection error:', error);
        process.exit(1);
    }
};
exports.disconnectDB = disconnectDB;
/**
 * Handle Connection Events
 */
const setupDBEvents = () => {
    mongoose_1.default.connection.on('connected', () => {
        console.log('✅ Mongoose connected to MongoDB');
    });
    mongoose_1.default.connection.on('disconnected', () => {
        console.log('⚠️ Mongoose disconnected from MongoDB');
    });
    mongoose_1.default.connection.on('error', (error) => {
        console.error('❌ MongoDB connection error:', error);
    });
};
exports.setupDBEvents = setupDBEvents;
//# sourceMappingURL=database.js.map