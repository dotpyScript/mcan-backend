import express, { Express, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Import configurations
import { connectDB, setupDBEvents } from "./config/database";

// Import routes
import authRoutes from "./routes/authRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import contactRoutes from "./routes/contactRoutes";

// Initialize Express app
const app: Express = express();

// ============================================
// 1. SECURITY MIDDLEWARE
// ============================================

// Helmet - Secure HTTP headers
app.use(helmet());

// CORS Configuration
const corsOptions = {
  origin: [
    process.env.FRONTEND_URL || "http://localhost:3000",
    "http://localhost:3000",
    "http://localhost:5000",
  ],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));

// Rate Limiting
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per 15 minutes
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit login attempts
  message: "Too many login attempts, please try again later.",
  skipSuccessfulRequests: true,
});

const paymentLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit payment verification attempts
  message: "Too many payment requests, please try again later.",
});

// ============================================
// 2. BODY PARSING MIDDLEWARE
// ============================================

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// ============================================
// 3. REQUEST LOGGING (Development)
// ============================================

if (process.env.NODE_ENV === "development") {
  app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// ============================================
// 4. HEALTH CHECK ENDPOINT
// ============================================

app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "API is running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ============================================
// 5. API ROUTES
// ============================================

// Auth Routes
app.use("/api/auth", authLimiter, authRoutes);

// Payment Routes
app.use("/api/payments", generalLimiter, paymentRoutes);
app.use("/api/payments/flutterwave/verify", paymentLimiter);

// Contact Routes
app.use("/api/contact", generalLimiter, contactRoutes);

// ============================================
// 6. 404 HANDLER
// ============================================

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.path,
  });
});

// ============================================
// 7. ERROR HANDLING MIDDLEWARE
// ============================================

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("❌ Error:", err);

  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === "development" ? err : {},
  });
});

// ============================================
// 8. START SERVER
// ============================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    setupDBEvents();

    // Start listening
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════╗
║   MCAN Backend Server Started          ║
╠════════════════════════════════════════╣
║ 🚀 Server: http://localhost:${PORT}       ║
║ 🌍 Environment: ${(process.env.NODE_ENV || "development").padEnd(23)} ║
║ 📊 Health: http://localhost:${PORT}/health  ║
╚════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\n⚠️  Shutting down server...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n⚠️  Shutting down server...");
  process.exit(0);
});

// Start the server
startServer();

export default app;
