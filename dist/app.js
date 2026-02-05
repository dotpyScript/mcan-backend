"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config();
// Import configurations
const database_1 = require("./config/database");
// Import routes
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const paymentRoutes_1 = __importDefault(require("./routes/paymentRoutes"));
const contactRoutes_1 = __importDefault(require("./routes/contactRoutes"));
// Initialize Express app
const app = (0, express_1.default)();
// ============================================
// 1. SECURITY MIDDLEWARE
// ============================================
// Helmet - Secure HTTP headers
app.use((0, helmet_1.default)());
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
app.use((0, cors_1.default)(corsOptions));
// Rate Limiting
const generalLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per 15 minutes
    message: "Too many requests from this IP, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
});
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit login attempts
    message: "Too many login attempts, please try again later.",
    skipSuccessfulRequests: true,
});
const paymentLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000, // 1 minute
    max: 10, // Limit payment verification attempts
    message: "Too many payment requests, please try again later.",
});
// ============================================
// 2. BODY PARSING MIDDLEWARE
// ============================================
app.use(express_1.default.json({ limit: "10mb" }));
app.use(express_1.default.urlencoded({ limit: "10mb", extended: true }));
// ============================================
// 3. REQUEST LOGGING (Development)
// ============================================
if (process.env.NODE_ENV === "development") {
    app.use((req, res, next) => {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
        next();
    });
}
// ============================================
// 4. HEALTH CHECK ENDPOINT
// ============================================
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running",
        timestamp: new Date().toISOString(),
    });
});
app.get("/api/health", (req, res) => {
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
app.use("/api/auth", authLimiter, authRoutes_1.default);
// Payment Routes
app.use("/api/payments", generalLimiter, paymentRoutes_1.default);
app.use("/api/payments/flutterwave/verify", paymentLimiter);
// Contact Routes
app.use("/api/contact", generalLimiter, contactRoutes_1.default);
// ============================================
// 6. 404 HANDLER
// ============================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
        path: req.path,
    });
});
// ============================================
// 7. ERROR HANDLING MIDDLEWARE
// ============================================
app.use((err, req, res, next) => {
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
        await (0, database_1.connectDB)();
        (0, database_1.setupDBEvents)();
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
    }
    catch (error) {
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
exports.default = app;
//# sourceMappingURL=app.js.map