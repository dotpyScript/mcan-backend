import { Request, Response } from "express";
import Contact from "../models/Contact";

interface AuthRequest extends Request {
  user?: any;
}

interface ContactBody {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

/**
 * Submit Contact Form
 */
export const submitContact = async (
  req: Request<{}, {}, ContactBody>,
  res: Response,
): Promise<void> => {
  try {
    const { fullName, email, phone, subject, message } = req.body;

    // Validate input
    if (!fullName || !email || !phone || !subject || !message) {
      res.status(400).json({
        success: false,
        message: "All fields are required",
      });
      return;
    }

    // Create contact record
    const contact = new Contact({
      fullName,
      email,
      phone,
      subject,
      message,
    });

    await contact.save();

    res.status(201).json({
      success: true,
      message:
        "Your message has been sent successfully. We will contact you soon.",
      data: {
        id: contact._id,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Get All Contact Messages (Admin)
 */
export const getAllMessages = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const filter = req.query.filter as string; // 'unread', 'responded', 'all'

    let query: any = {};

    if (filter === "unread") {
      query = { read: false };
    } else if (filter === "responded") {
      query = { responded: true };
    }

    const messages = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Contact.countDocuments(query);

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
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Get Message by ID (Admin)
 */
export const getMessageById = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    const message = await Contact.findByIdAndUpdate(
      id,
      { read: true },
      { new: true },
    );

    if (!message) {
      res.status(404).json({
        success: false,
        message: "Message not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Respond to Contact Message (Admin)
 */
export const respondToMessage = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;
    const { response } = req.body;

    if (!response) {
      res.status(400).json({
        success: false,
        message: "Response message is required",
      });
      return;
    }

    const message = await Contact.findByIdAndUpdate(
      id,
      {
        response,
        responded: true,
        respondedAt: new Date(),
      },
      { new: true },
    );

    if (!message) {
      res.status(404).json({
        success: false,
        message: "Message not found",
      });
      return;
    }

    // TODO: Send email response to user
    // await sendResponseEmail(message.email, response);

    res.status(200).json({
      success: true,
      message: "Response sent successfully",
      data: message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Delete Message (Admin)
 */
export const deleteMessage = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params;

    const message = await Contact.findByIdAndDelete(id);

    if (!message) {
      res.status(404).json({
        success: false,
        message: "Message not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};

/**
 * Get Contact Statistics (Admin)
 */
export const getContactStats = async (
  req: AuthRequest,
  res: Response,
): Promise<void> => {
  try {
    const totalMessages = await Contact.countDocuments();
    const unreadMessages = await Contact.countDocuments({ read: false });
    const respondedMessages = await Contact.countDocuments({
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
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
