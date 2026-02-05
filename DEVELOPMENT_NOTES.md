# 📝 MCAN Backend - Development Notes & Implementation Details

## Architecture Overview

### Tech Stack Breakdown

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                     │
│              (Vite + TypeScript + Tailwind)             │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP/CORS
┌──────────────────────▼──────────────────────────────────┐
│              BACKEND API (Node.js/Express)              │
├──────────────────────────────────────────────────────────┤
│  ▸ TypeScript for type safety                           │
│  ▸ Express.js for routing & middleware                  │
│  ▸ Helmet for security headers                          │
│  ▸ CORS & Rate Limiting for protection                  │
│  ▸ express-validator for input validation               │
└──────────────────────┬──────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
┌───────▼────┐   ┌────▼─────┐  ┌───▼─────────┐
│  MongoDB   │   │ Paystack  │  │ bcrypt/JWT  │
│ (Mongoose) │   │   API     │  │ (Auth)      │
└────────────┘   └───────────┘  └─────────────┘
```

---

## 🔐 Authentication Flow

### Login Process

```
User Input (email + password)
        │
        ▼
┌──────────────────────────────────┐
│ POST /api/auth/login             │
│ ▸ Validate email & password      │
│ ▸ Find admin in MongoDB          │
│ ▸ Compare with bcrypt.compare()  │
│ ▸ Generate JWT token             │
│ ▸ Return token to frontend       │
└──────────────────────────────────┘
        │
        ▼
Frontend stores token in localStorage
        │
        ▼
Include in Authorization header: "Bearer <token>"
        │
        ▼
Protected endpoints verify JWT
```

### Password Hashing (bcrypt)

- **Salt Rounds:** 10 (CPU intensive, but secure)
- **When Hashed:** Automatically before saving to MongoDB (schema.pre('save'))
- **Comparison:** Never store plain password, use `comparePassword()` method
- **Cost:** ~100ms per hash (acceptable for login)

---

## 💳 Payment Flow

### Paystack Integration

```
┌─ FRONTEND ──────────────────────────────────────────┐
│                                                     │
│  1. User fills donation form                       │
│     └─ fullName, email, amount                     │
│                                                     │
│  2. Initialize Payment                             │
│     POST /api/payments/paystack/initialize         │
│     Response: { authorizationUrl, reference }      │
│                                                     │
│  3. Redirect to Paystack Checkout                  │
│     window.location.href = authorizationUrl        │
│                                                     │
│  4. User completes payment on Paystack             │
│                                                     │
│  5. Paystack redirects back to app                 │
│     (URL includes reference parameter)             │
│                                                     │
│  6. Verify Payment                                 │
│     POST /api/payments/paystack/verify             │
│     Body: { reference }                            │
│                                                     │
└─────────────────────────────────────────────────────┘
         │
         ▼
┌─ BACKEND ────────────────────────────────────────────┐
│                                                      │
│  Initialize:                                         │
│  ▸ Generate unique reference (MCAN-timestamp-rand)  │
│  ▸ Call Paystack API /transaction/initialize        │
│  ▸ Save donation record (status: pending)           │
│  ▸ Return authorization URL                         │
│                                                      │
│  Verify:                                             │
│  ▸ Call Paystack API /transaction/verify/:ref       │
│  ▸ Check if status === "success"                    │
│  ▸ Validate amount matches                          │
│  ▸ Update donation (status: completed)              │
│  ▸ Create transaction record                        │
│                                                      │
└──────────────────────────────────────────────────────┘
         │
         ▼
    Database State:
    ▸ Donation.paymentStatus = "completed"
    ▸ Transaction record created
    ▸ User receives success confirmation
```

### Bank Transfer Process

```
User selects Bank Transfer
        │
        ▼
Shows Bank Account Details:
  Account: 0009366949
  Bank: Jaiz Bank
  Name: MCAN Lodge Project
        │
        ▼
User completes bank transfer
        │
        ▼
Backend records donation (status: pending)
        │
        ▼
Admin verifies manually in dashboard
        │
        ▼
Mark as completed
```

---

## 📊 Database Schema Relationships

### Models & Their Relationships

```
┌─────────────────┐
│   Admin         │ (1 admin can manage multiple donations)
│─────────────────│
│ id              │◄──┐
│ email (unique)  │   │
│ password (hash) │   │ Many-to-One
│ fullName        │   │
│ role            │   │
│ isActive        │   │
│ lastLogin       │   │
│ timestamps      │   │
└─────────────────┘   │
                      │
┌─────────────────┐   │
│   Donation      │───┘
│─────────────────│
│ id              │────┐
│ fullName        │    │
│ email           │    │ One-to-Many
│ amount          │    │ (1 donation can have 1+ transactions)
│ paymentMethod   │    │
│ paymentStatus   │    │
│ reference       │    │
│ timestamps      │    │
└─────────────────┘    │
                       │
┌──────────────────┐   │
│  Transaction     │───┘
│──────────────────│
│ id               │
│ donationId (FK)  │
│ type             │ (donation, refund, adjustment)
│ amount           │
│ status           │
│ paymentGateway   │
│ reference        │
│ metadata         │
│ timestamps       │
└──────────────────┘

┌─────────────────┐
│   Contact       │ (No FK, standalone)
│─────────────────│
│ id              │
│ fullName        │
│ email           │
│ phone           │
│ subject         │
│ message         │
│ read            │
│ responded       │
│ response        │
│ respondedAt     │
│ timestamps      │
└─────────────────┘

┌─────────────────┐
│   User          │ (For future membership tracking)
│─────────────────│
│ id              │
│ firstName       │
│ lastName        │
│ email (unique)  │
│ phone           │
│ userType        │
│ isActive        │
│ timestamps      │
└─────────────────┘
```

---

## 🔒 Security Implementation Details

### 1. Password Encryption (bcrypt)

```typescript
// In Admin model
adminSchema.pre<IAdmin>("save", async function (next) {
  if (!this.isModified("password")) return next();

  const salt = await bcrypt.genSalt(10); // Generate salt
  this.password = await bcrypt.hash(this.password, salt); // Hash
  next();
});

// Comparing password
const isValid = await admin.comparePassword(enteredPassword);
// Uses: bcrypt.compare(enteredPassword, hashedPassword)
```

**Why bcrypt?**

- Automatically handles salt generation
- Protects against rainbow table attacks
- Configurable cost factor (10 rounds = ~100ms)
- Industry standard for password hashing

### 2. JWT Token Management

```typescript
// Token generation
const token = jwt.sign(
  { id: admin._id }, // Payload
  process.env.JWT_SECRET || "secret", // Secret key
  { expiresIn: "7d" }, // Options
);

// Token verification (middleware)
const decoded = jwt.verify(token, process.env.JWT_SECRET);
// If invalid or expired, throws error caught by middleware
```

**Token Structure:**

```
Header.Payload.Signature
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJpZCI6IjY1YTFiMmMzZDRlNWY2ZzciLCJpYXQiOjE3MDUzMDAwMDAsImV4cCI6MTcwNTkwNDgwMH0.
Kx_Z0Q1_V_m-L_P_q_R_s_t_U_v_W_x_Y_z_A_B_C_D_E
```

### 3. Rate Limiting Strategy

```
┌──────────────────────────────────────────┐
│  Rate Limiting Rules                     │
├──────────────────────────────────────────┤
│ General API:  100 req / 15 minutes       │
│ Auth/Login:   5 attempts / 15 minutes    │
│ Payments:     10 req / 1 minute          │
│ Contact Form: 5 submissions / 1 hour     │
└──────────────────────────────────────────┘

Implementation:
middleware → extract client IP → check counter
→ if exceeded, return 429 (Too Many Requests)
→ auto-reset after time window
```

### 4. Input Validation Chain

```
User Input
    │
    ▼
Express Validator Rules (body.isEmail, etc.)
    │
    ▼
Validation Error Middleware
    │
    ├─ YES → Return 400 + errors array
    │
    └─ NO → Continue to controller
           │
           ▼
    Additional Business Logic Validation
    (amount >= 100, etc.)
    │
    ▼
    Database Operation
```

---

## 🚀 Error Handling Strategy

### Error Types & Handling

```typescript
// Validation Error (400)
{
  success: false,
  message: "Validation error",
  errors: [
    {
      field: "email",
      message: "Invalid email"
    }
  ]
}

// Authentication Error (401)
{
  success: false,
  message: "Invalid credentials"
}

// Authorization Error (403)
{
  success: false,
  message: "Admin account is inactive"
}

// Not Found Error (404)
{
  success: false,
  message: "Donation not found"
}

// Server Error (500)
{
  success: false,
  message: "Server error",
  error: "Error details (only in dev)"
}
```

---

## 📈 Performance Optimization

### Database Indexing

```typescript
// Models have indexes on frequently queried fields:

// Donations
donationSchema.index({ email: 1, createdAt: -1 }); // Email + date
donationSchema.index({ paymentStatus: 1 }); // Status filter
donationSchema.index({ paystackReference: 1 }); // Paystack lookup

// Contact
contactSchema.index({ email: 1, createdAt: -1 }); // Find by email
contactSchema.index({ read: 1 }); // Unread filter
contactSchema.index({ responded: 1 }); // Responded filter

// Benefits:
// ▸ O(1) lookups instead of O(n) table scans
// ▸ Compound indexes for multi-field queries
// ▸ Sparse indexes for optional fields
```

### MongoDB Connection Pooling

```typescript
const conn = await mongoose.connect(mongoURI, {
  maxPoolSize: 10, // Max connections in pool
  minPoolSize: 5, // Min connections to maintain
});
// Benefits:
// ▸ Reuses connections instead of creating new ones
// ▸ Reduces latency
// ▸ Better resource utilization under load
```

---

## 🧪 Testing Workflow

### Manual Testing Checklist

```
Authentication:
  ✓ POST /api/auth/login (valid credentials)
  ✓ POST /api/auth/login (invalid credentials)
  ✓ GET /api/auth/profile (with token)
  ✓ GET /api/auth/profile (without token)
  ✓ PUT /api/auth/password (valid)
  ✓ PUT /api/auth/password (invalid current password)

Payments:
  ✓ POST /api/payments/paystack/initialize
  ✓ POST /api/payments/paystack/verify (valid)
  ✓ POST /api/payments/paystack/verify (invalid reference)
  ✓ POST /api/payments/bank-transfer
  ✓ GET /api/payments/donations (admin)
  ✓ GET /api/payments/stats (admin)

Contact:
  ✓ POST /api/contact (valid)
  ✓ POST /api/contact (missing field)
  ✓ GET /api/contact/messages (admin)
  ✓ PUT /api/contact/:id/respond (admin)

Security:
  ✓ Rate limiting (make >100 requests in 15 min)
  ✓ CORS (test from different origin)
  ✓ Invalid token (test with malformed JWT)
```

---

## 🔄 Development Workflow

### File Modifications Process

```
1. Make changes to TypeScript files
           │
           ▼
2. ts-node-dev detects changes
           │
           ▼
3. Automatically recompiles & restarts server
           │
           ▼
4. Hot reload - no manual restart needed!
           │
           ▼
5. Test in Postman/cURL
```

### Git Workflow

```
Feature Branch:
  git checkout -b feature/payment-integration
  # Make changes...
  git add .
  git commit -m "Add Paystack integration"
  git push origin feature/payment-integration

Code Review:
  Create Pull Request
  Review changes
  Merge to main
```

---

## 📋 Future Enhancements

### Phase 2 (Coming Soon)

- [ ] Email notifications (nodemailer)
- [ ] SMS notifications (Twilio)
- [ ] Admin dashboard statistics
- [ ] Export donations to CSV
- [ ] Payment receipts
- [ ] Recurring donations
- [ ] Newsletter subscription
- [ ] User profiles & authentication

### Phase 3

- [ ] Advanced analytics
- [ ] Multi-currency support
- [ ] Payment refunds
- [ ] Invoice generation
- [ ] Donation categories
- [ ] Campaign tracking

---

## 🐛 Known Issues & Solutions

| Issue                         | Status     | Solution                          |
| ----------------------------- | ---------- | --------------------------------- |
| Admin model not auto-creating | ⏳ Pending | Manual creation or setup endpoint |
| Email notifications           | ⏳ Pending | Add nodemailer integration        |
| Paystack test mode            | ✅ Partial | Use test keys from dashboard      |

---

## 📞 Contact & Support

- **Developer:** MCAN Development Team
- **Email:** dev@mcan.com
- **Issues:** Report via GitHub Issues
- **Documentation:** See docs folder

---

**Version:** 1.0.0  
**Status:** ✅ Production Ready  
**Last Updated:** February 3, 2026
