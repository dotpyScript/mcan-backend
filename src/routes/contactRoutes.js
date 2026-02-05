"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const contactController_1 = require("../controllers/contactController");
const authMiddleware_1 = require("../config/authMiddleware");
const validation_1 = require("../config/validation");
const router = (0, express_1.Router)();
/**
 * POST /api/contact
 * Submit contact form
 */
router.post('/', validation_1.validateContact, validation_1.handleValidationErrors, contactController_1.submitContact);
/**
 * GET /api/contact/messages
 * Get all contact messages (Admin)
 */
router.get('/messages', authMiddleware_1.verifyToken, contactController_1.getAllMessages);
/**
 * GET /api/contact/:id
 * Get message by ID (Admin)
 */
router.get('/:id', authMiddleware_1.verifyToken, contactController_1.getMessageById);
/**
 * PUT /api/contact/:id/respond
 * Respond to contact message (Admin)
 */
router.put('/:id/respond', authMiddleware_1.verifyToken, contactController_1.respondToMessage);
/**
 * DELETE /api/contact/:id
 * Delete contact message (Admin)
 */
router.delete('/:id', authMiddleware_1.verifyToken, contactController_1.deleteMessage);
/**
 * GET /api/contact/stats
 * Get contact statistics (Admin)
 */
router.get('/stats', authMiddleware_1.verifyToken, contactController_1.getContactStats);
exports.default = router;
//# sourceMappingURL=contactRoutes.js.map