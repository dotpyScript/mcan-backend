import { Router } from "express";
import {
  submitContact,
  getAllMessages,
  getMessageById,
  respondToMessage,
  deleteMessage,
  getContactStats,
} from "../controllers/contactController";
import { verifyToken } from "../config/authMiddleware";
import { validateContact, handleValidationErrors } from "../config/validation";

const router = Router();

/**
 * POST /api/contact
 * Submit contact form
 */
router.post("/", validateContact, handleValidationErrors, submitContact);

/**
 * GET /api/contact/messages
 * Get all contact messages (Admin)
 */
router.get("/messages", verifyToken, getAllMessages);

/**
 * GET /api/contact/:id
 * Get message by ID (Admin)
 */
router.get("/:id", verifyToken, getMessageById);

/**
 * PUT /api/contact/:id/respond
 * Respond to contact message (Admin)
 */
router.put("/:id/respond", verifyToken, respondToMessage);

/**
 * DELETE /api/contact/:id
 * Delete contact message (Admin)
 */
router.delete("/:id", verifyToken, deleteMessage);

/**
 * GET /api/contact/stats
 * Get contact statistics (Admin)
 */
router.get("/stats", verifyToken, getContactStats);

export default router;
