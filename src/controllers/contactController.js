"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getContactStats = exports.deleteMessage = exports.respondToMessage = exports.getMessageById = exports.getAllMessages = exports.submitContact = void 0;
const Contact_1 = __importDefault(require("../models/Contact"));
/**
 * Submit Contact Form
 */
const submitContact = async (req, res) => {
    try {
        const { fullName, email, phone, subject, message } = req.body;
        // Validate input
        if (!fullName || !email || !phone || !subject || !message) {
            res.status(400).json({
                success: false,
                message: 'All fields are required',
            });
            return;
        }
        // Create contact record
        const contact = new Contact_1.default({
            fullName,
            email,
            phone,
            subject,
            message,
        });
        await contact.save();
        res.status(201).json({
            success: true,
            message: 'Your message has been sent successfully. We will contact you soon.',
            data: {
                id: contact._id,
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};
exports.submitContact = submitContact;
/**
 * Get All Contact Messages (Admin)
 */
const getAllMessages = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const filter = req.query.filter; // 'unread', 'responded', 'all'
        let query = {};
        if (filter === 'unread') {
            query = { read: false };
        }
        else if (filter === 'responded') {
            query = { responded: true };
        }
        const messages = await Contact_1.default.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const total = await Contact_1.default.countDocuments(query);
        res.status(200).json({
            success: true,
            data: messages,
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
            message: 'Server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};
exports.getAllMessages = getAllMessages;
/**
 * Get Message by ID (Admin)
 */
const getMessageById = async (req, res) => {
    try {
        const { id } = req.params;
        const message = await Contact_1.default.findByIdAndUpdate(id, { read: true }, { new: true });
        if (!message) {
            res.status(404).json({
                success: false,
                message: 'Message not found',
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: message,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};
exports.getMessageById = getMessageById;
/**
 * Respond to Contact Message (Admin)
 */
const respondToMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const { response } = req.body;
        if (!response) {
            res.status(400).json({
                success: false,
                message: 'Response message is required',
            });
            return;
        }
        const message = await Contact_1.default.findByIdAndUpdate(id, {
            response,
            responded: true,
            respondedAt: new Date(),
        }, { new: true });
        if (!message) {
            res.status(404).json({
                success: false,
                message: 'Message not found',
            });
            return;
        }
        // TODO: Send email response to user
        // await sendResponseEmail(message.email, response);
        res.status(200).json({
            success: true,
            message: 'Response sent successfully',
            data: message,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};
exports.respondToMessage = respondToMessage;
/**
 * Delete Message (Admin)
 */
const deleteMessage = async (req, res) => {
    try {
        const { id } = req.params;
        const message = await Contact_1.default.findByIdAndDelete(id);
        if (!message) {
            res.status(404).json({
                success: false,
                message: 'Message not found',
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Message deleted successfully',
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};
exports.deleteMessage = deleteMessage;
/**
 * Get Contact Statistics (Admin)
 */
const getContactStats = async (req, res) => {
    try {
        const totalMessages = await Contact_1.default.countDocuments();
        const unreadMessages = await Contact_1.default.countDocuments({ read: false });
        const respondedMessages = await Contact_1.default.countDocuments({
            responded: true,
        });
        const pendingMessages = totalMessages - respondedMessages;
        res.status(200).json({
            success: true,
            data: {
                totalMessages,
                unreadMessages,
                respondedMessages,
                pendingMessages,
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
};
exports.getContactStats = getContactStats;
//# sourceMappingURL=contactController.js.map