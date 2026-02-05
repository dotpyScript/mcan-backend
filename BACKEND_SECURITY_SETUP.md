# Backend Security Configuration Guide

## Express.js Security Middleware Setup

### 1. Install Security Dependencies

```bash
npm install express-validator helmet cors dotenv express-ratelimit
```

### 2. Complete Express Server Setup with Security

```javascript
// server.js or app.js
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-ratelimit");
const { body, validationResult } = require("express-validator");
require("dotenv").config();

const app = express();

// ============================================
// 1. SECURITY HEADERS (Helmet)
// ============================================
app.use(helmet());
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      fontSrc: ["'self'", "data:"],
      connectSrc: [
        "'self'",
        "https://api.paystack.co",
        "https://*.emailjs.com",
      ],
      frameSrc: ["https://checkout.paystack.com"],
      upgradeInsecureRequests: [],
    },
  }),
);

// ============================================
// 2. CORS CONFIGURATION
// ============================================
const corsOptions = {
  origin: [
    "https://yourdomain.com",
    "https://www.yourdomain.com",
    process.env.FRONTEND_URL || "http://localhost:3000",
  ],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// ============================================
// 3. RATE LIMITING
// ============================================

// General rate limiter (applies to all requests)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Contact form rate limiter (stricter)
const contactFormLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // limit each IP to 5 contact form submissions per hour
  message: "Too many contact form submissions, please try again later.",
  skip: (req) => req.method !== "POST",
});

// Payment verification rate limiter
const paymentLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 payment verifications per minute
  message: "Too many payment verification requests, please try again later.",
});

// Login/Auth rate limiter (if you add authentication)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 login attempts per 15 minutes
  message: "Too many login attempts, please try again later.",
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Apply general limiter to all routes
app.use(generalLimiter);

// ============================================
// 4. BODY PARSER WITH SIZE LIMITS
// ============================================
app.use(express.json({ limit: "10kb" })); // Limit JSON payload to 10KB
app.use(express.urlencoded({ limit: "10kb", extended: true }));

// ============================================
// 5. CSRF PROTECTION
// ============================================
// Install: npm install csurf cookie-parser
const cookieParser = require("cookie-parser");
const csrf = require("csurf");

app.use(cookieParser(process.env.COOKIE_SECRET || "your-secret-key"));

// CSRF protection middleware
const csrfProtection = csrf({ cookie: false });

// ============================================
// 6. INPUT VALIDATION & SANITIZATION
// ============================================
// Install: npm install express-sanitizer
const sanitizer = require("express-sanitizer");
app.use(sanitizer());

// ============================================
// ROUTES WITH SECURITY
// ============================================

// Contact Form Route
app.post(
  "/api/contact",
  contactFormLimiter, // Apply rate limiter
  csrfProtection,
  [
    // Validation
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be 2-100 characters"),
    body("email")
      .trim()
      .isEmail()
      .withMessage("Valid email is required")
      .normalizeEmail(),
    body("subject")
      .trim()
      .notEmpty()
      .withMessage("Subject is required")
      .isLength({ min: 5, max: 200 })
      .withMessage("Subject must be 5-200 characters"),
    body("message")
      .trim()
      .notEmpty()
      .withMessage("Message is required")
      .isLength({ min: 10, max: 5000 })
      .withMessage("Message must be 10-5000 characters"),
  ],
  async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const { name, email, subject, message } = req.body;

      // Sanitize inputs
      const sanitizedData = {
        name: req.sanitize(name),
        email: req.sanitize(email),
        subject: req.sanitize(subject),
        message: req.sanitize(message),
      };

      // Additional email verification (optional)
      // Send email via your email service
      // await sendContactEmail(sanitizedData);

      res.json({
        success: true,
        message: "Thank you for contacting us. We will respond soon.",
      });
    } catch (error) {
      console.error("Contact form error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },
);

// ============================================
// PAYMENT VERIFICATION ROUTE
// ============================================
app.post(
  "/api/verify-payment",
  paymentLimiter, // Apply rate limiter
  [
    body("reference")
      .trim()
      .notEmpty()
      .withMessage("Reference is required")
      .isLength({ min: 5, max: 100 })
      .withMessage("Invalid reference format"),
    body("email").trim().isEmail().withMessage("Valid email is required"),
    body("amount").isFloat({ min: 100 }).withMessage("Invalid amount"),
  ],
  async (req, res) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const { reference, email, amount } = req.body;

      // Verify with Paystack
      const response = await fetch(
        `https://api.paystack.co/transaction/verify/${reference}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          },
        },
      );

      const data = await response.json();

      if (!data.status || data.data.status !== "success") {
        return res.status(400).json({
          success: false,
          message: "Payment verification failed",
        });
      }

      // Additional verification checks
      if (
        data.data.customer.email !== email ||
        data.data.amount !== Math.floor(parseFloat(amount) * 100)
      ) {
        return res.status(400).json({
          success: false,
          message: "Payment details do not match",
        });
      }

      // Save donation to database
      // await saveDonation({
      //   name: data.data.customer.customer_code,
      //   email: email,
      //   amount: amount,
      //   reference: reference,
      //   status: 'completed',
      //   timestamp: new Date(),
      // });

      res.json({
        success: true,
        message: "Payment verified successfully",
        transactionId: reference,
      });
    } catch (error) {
      console.error("Payment verification error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },
);

// ============================================
// DONATION ROUTE
// ============================================
app.post(
  "/api/donation",
  generalLimiter,
  [
    body("fullName")
      .trim()
      .notEmpty()
      .withMessage("Full name is required")
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be 2-100 characters"),
    body("email").trim().isEmail().withMessage("Valid email is required"),
    body("amount")
      .isFloat({ min: 100 })
      .withMessage("Minimum donation is ₦100"),
    body("address")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Address too long"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    try {
      const { fullName, email, amount, address } = req.body;

      // Save bank transfer donation
      // await saveDonation({
      //   method: 'bank_transfer',
      //   fullName,
      //   email,
      //   amount,
      //   address,
      //   status: 'pending_verification',
      //   timestamp: new Date(),
      // });

      // Send confirmation email
      // await sendDonationConfirmation(email, fullName, amount);

      res.json({
        success: true,
        message:
          "Donation details received. Check your email for confirmation.",
      });
    } catch (error) {
      console.error("Donation error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  },
);

// ============================================
// ERROR HANDLING
// ============================================
app.use((err, req, res, next) => {
  // CSRF token error
  if (err.code === "EBADCSRFTOKEN") {
    res.status(403).json({
      success: false,
      message: "Invalid CSRF token",
    });
  }
  // Other errors
  else {
    console.error("Server error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ============================================
// LOGGING MIDDLEWARE (Optional)
// ============================================
const fs = require("fs");
const path = require("path");

const logFile = path.join(__dirname, "logs", "access.log");

app.use((req, res, next) => {
  const log = `${new Date().toISOString()} - ${req.method} ${req.path} - ${req.ip}\n`;
  fs.appendFile(logFile, log, (err) => {
    if (err) console.error("Logging error:", err);
  });
  next();
});

// ============================================
// SERVER START
// ============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log("Security features enabled:");
  console.log("✓ Helmet (Security Headers)");
  console.log("✓ CORS Protection");
  console.log("✓ Rate Limiting");
  console.log("✓ Input Validation & Sanitization");
  console.log("✓ CSRF Protection");
});
```

---

## Environment Variables Template (.env)

```bash
# Server Configuration
NODE_ENV=production
PORT=5000

# Frontend Configuration
FRONTEND_URL=https://yourdomain.com

# API Keys (Keep Secret!)
PAYSTACK_SECRET_KEY=sk_live_xxxxxxxxxxxxx
PAYSTACK_PUBLIC_KEY=pk_live_xxxxxxxxxxxxx

# Email Service
EMAILJS_SERVICE_ID=service_xxxxx
EMAILJS_TEMPLATE_ID=template_xxxxx
EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxx

# Database (if using)
DATABASE_URL=mongodb://user:password@host:port/db

# Security
COOKIE_SECRET=your-super-secret-cookie-key-change-this
CSRF_SECRET=your-csrf-secret-key

# Logging
LOG_LEVEL=info
```

---

## Deployment Security Checklist

### Before Deploying to Production

- [ ] All environment variables are set in production
- [ ] Helmet is enabled with CSP headers
- [ ] CORS is configured for production domain only
- [ ] Rate limiting is enabled on all endpoints
- [ ] HTTPS/SSL is configured
- [ ] Payment API keys are from production (not test)
- [ ] Email service is configured for production
- [ ] Database credentials are secure
- [ ] Logging is configured
- [ ] Regular backups are set up
- [ ] Security monitoring is in place
- [ ] Error messages don't leak sensitive info
- [ ] All dependencies are up to date
- [ ] Security headers are verified with tools like securityheaders.com

---

## Nginx Configuration (For Additional Security)

```nginx
# /etc/nginx/sites-available/default

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

    # Proxy to Node.js
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## Regular Security Maintenance

### Monthly

- [ ] Run `npm audit` and fix vulnerabilities
- [ ] Review server logs for suspicious activity
- [ ] Update dependencies

### Quarterly

- [ ] Security code review
- [ ] Penetration testing
- [ ] Update SSL certificates (if needed)

### Annually

- [ ] Full security audit
- [ ] Update security policies
- [ ] Review infrastructure

---

**Note:** This is a comprehensive security setup. Adjust based on your specific requirements and hosting platform.
