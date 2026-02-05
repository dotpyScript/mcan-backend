# 🚀 MCAN Backend API - Complete Setup Guide

## Project Overview

You now have a fully-featured TypeScript/Node.js backend for the MCAN Rivers State web application with:

- ✅ **Admin Authentication** with JWT & bcrypt password hashing
- ✅ **Payment Integration** with Paystack & Bank Transfer support
- ✅ **Contact Form Management** with response tracking
- ✅ **MongoDB Database** with Mongoose ODM
- ✅ **Security** with Helmet, CORS, Rate Limiting
- ✅ **Input Validation** with express-validator
- ✅ **TypeScript** for type safety

---

## 📁 Project Structure

```
mcan-backend/
├── src/
│   └── app.ts                    # Main Express application
├── config/
│   ├── authMiddleware.ts         # JWT verification middleware
│   ├── database.ts               # MongoDB connection setup
│   ├── validation.ts             # Input validation rules
│   └── utils.ts                  # Utility functions
├── models/
│   ├── Admin.ts                  # Admin schema with bcrypt
│   ├── Donation.ts               # Donation records
│   ├── Contact.ts                # Contact form submissions
│   ├── User.ts                   # User profiles
│   └── Transaction.ts            # Transaction history
├── controllers/
│   ├── authController.ts         # Authentication logic
│   ├── paymentController.ts      # Payment processing
│   └── contactController.ts      # Contact management
├── routes/
│   ├── authRoutes.ts             # Auth endpoints
│   ├── paymentRoutes.ts          # Payment endpoints
│   └── contactRoutes.ts          # Contact endpoints
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
├── .env                          # Environment variables (dev)
├── .env.example                  # Environment template
└── README.md                      # This file
```

---

## 🛠️ Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Update `.env` with your credentials:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/mcan-backend

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d

# Paystack (Get from https://dashboard.paystack.com)
PAYSTACK_SECRET_KEY=sk_live_your_key_here
PAYSTACK_PUBLIC_KEY=pk_live_your_key_here

# Bank Details
JAIZ_BANK_ACCOUNT=0009366949
JAIZ_BANK_NAME=Jaiz Bank
JAIZ_ACCOUNT_NAME=MCAN Lodge Project

# Frontend
FRONTEND_URL=http://localhost:3000
```

### 3. Start MongoDB

```bash
# Using MongoDB locally
mongod

# Or use MongoDB Atlas (update MONGODB_URI in .env)
```

### 4. Start the Server

**Development Mode (with auto-reload):**

```bash
npm run dev
```

**Production Mode:**

```bash
npm run build
npm start
```

---

## 📊 API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint    | Description       | Auth   |
| ------ | ----------- | ----------------- | ------ |
| POST   | `/login`    | Admin login       | ❌     |
| GET    | `/profile`  | Get admin profile | ✅ JWT |
| PUT    | `/password` | Update password   | ✅ JWT |
| POST   | `/logout`   | Logout            | ✅ JWT |

**Login Example:**

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@mcan.com",
    "password": "admin123456"
  }'
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "admin": {
    "id": "65a1b2c3d4e5f6g7h8i9j0k",
    "email": "admin@mcan.com",
    "fullName": "Admin Name",
    "role": "admin"
  }
}
```

---

### Payments (`/api/payments`)

#### Paystack Integration

**Initialize Payment:**

```bash
curl -X POST http://localhost:5000/api/payments/paystack/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "amount": 5000
  }'
```

**Verify Payment:**

```bash
curl -X POST http://localhost:5000/api/payments/paystack/verify \
  -H "Content-Type: application/json" \
  -d '{
    "reference": "MCAN-1234567890-abcdef"
  }'
```

#### Bank Transfer

**Record Bank Transfer:**

```bash
curl -X POST http://localhost:5000/api/payments/bank-transfer \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "phone": "08012345678",
    "amount": 10000,
    "paymentMethod": "bank_transfer"
  }'
```

#### Admin Dashboard

| Method | Endpoint         | Description               | Auth   |
| ------ | ---------------- | ------------------------- | ------ |
| GET    | `/donations`     | All donations (paginated) | ✅ JWT |
| GET    | `/donations/:id` | Single donation details   | ✅ JWT |
| GET    | `/stats`         | Donation statistics       | ✅ JWT |

---

### Contact Forms (`/api/contact`)

**Submit Contact Form:**

```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Visitor Name",
    "email": "visitor@example.com",
    "phone": "08012345678",
    "subject": "Inquiry about MCAN",
    "message": "I would like to know more about the MCAN Lodge Project."
  }'
```

#### Admin Management

| Method | Endpoint       | Description                | Auth   |
| ------ | -------------- | -------------------------- | ------ |
| GET    | `/messages`    | All messages (with filter) | ✅ JWT |
| GET    | `/:id`         | Message details            | ✅ JWT |
| PUT    | `/:id/respond` | Send response              | ✅ JWT |
| DELETE | `/:id`         | Delete message             | ✅ JWT |
| GET    | `/stats`       | Contact statistics         | ✅ JWT |

---

## 🔐 Security Features

### 1. Password Encryption (bcrypt)

- Admin passwords are automatically hashed with 10 salt rounds
- Never stored or transmitted in plain text

### 2. JWT Authentication

- Tokens expire after 7 days (configurable)
- Verified on protected endpoints
- Sent via Authorization header: `Authorization: Bearer <token>`

### 3. Security Headers (Helmet)

- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security (HTTPS)

### 4. Rate Limiting

- **General**: 100 requests/15 minutes
- **Auth**: 5 login attempts/15 minutes
- **Payments**: 10 requests/minute

### 5. Input Validation

- Email format validation
- Amount validation (minimum ₦100)
- Required field checks
- XSS protection with input sanitization

### 6. CORS Protection

- Only allows requests from frontend URL
- Credentials support enabled
- Specific HTTP methods allowed

---

## 📈 Database Models

### Admin

```typescript
{
  email: string (unique)
  password: string (encrypted with bcrypt)
  fullName: string
  role: 'admin' | 'super_admin'
  isActive: boolean
  lastLogin: Date
  createdAt: Date
  updatedAt: Date
}
```

### Donation

```typescript
{
  fullName: string
  email: string
  phone?: string
  address?: string
  amount: number
  paymentMethod: 'bank_transfer' | 'paystack'
  paymentStatus: 'pending' | 'completed' | 'failed'
  paystackReference?: string
  transactionId?: string
  createdAt: Date
  updatedAt: Date
}
```

### Contact

```typescript
{
  fullName: string
  email: string
  phone: string
  subject: string
  message: string
  read: boolean
  responded: boolean
  response?: string
  respondedAt?: Date
  createdAt: Date
  updatedAt: Date
}
```

---

## 🚀 Frontend Integration

### 1. Paystack Payment Flow

```javascript
// Frontend (React)
const response = await fetch(
  "http://localhost:5000/api/payments/paystack/initialize",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fullName: "John Doe",
      email: "john@example.com",
      amount: 5000,
    }),
  },
);

const data = await response.json();
// Redirect to: data.data.authorizationUrl

// After payment, verify:
const verification = await fetch(
  "http://localhost:5000/api/payments/paystack/verify",
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reference: paymentReference }),
  },
);
```

### 2. Admin Authentication

```javascript
// Login
const login = await fetch("http://localhost:5000/api/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "admin@mcan.com",
    password: "password123",
  }),
});

const { token } = await login.json();
localStorage.setItem("token", token);

// Protected Requests
const profile = await fetch("http://localhost:5000/api/auth/profile", {
  headers: { Authorization: `Bearer ${token}` },
});
```

---

## 🧪 Testing with Postman/cURL

### 1. Health Check

```bash
curl http://localhost:5000/health
```

### 2. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@mcan.com",
    "password": "admin123456"
  }'
```

### 3. Get Profile (with token)

```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 📝 Next Steps

### 1. Initial Admin Setup

You need to create the first admin user. Options:

**Option A: MongoDB CLI**

```bash
# Connect to MongoDB
mongosh

# Select database
use mcan-backend

# Create admin (password will be hashed on next login)
db.admins.insertOne({
  email: "admin@mcan.com",
  password: "admin123456",  // Will be hashed
  fullName: "MCAN Admin",
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

**Option B: Create Setup Endpoint**
Create a temporary setup endpoint (remove after initialization):

```typescript
router.post("/setup", async (req, res) => {
  const admin = new Admin({
    email: "admin@mcan.com",
    password: "admin123456",
    fullName: "MCAN Admin",
    role: "admin",
  });
  await admin.save();
  res.json({ success: true, message: "Admin created" });
});
```

### 2. Deploy to Production

- Set `NODE_ENV=production`
- Use MongoDB Atlas
- Update JWT_SECRET with strong key
- Configure HTTPS
- Set proper FRONTEND_URL

### 3. Add Email Notifications

- Implement payment confirmations
- Contact form responses
- Admin alerts

### 4. Add Logging

- Log all transactions
- Track failed payments
- Monitor API usage

---

## 🐛 Troubleshooting

### MongoDB Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

**Solution:** Start MongoDB: `mongod`

### Invalid Token

```
Error: Invalid or expired token
```

**Solution:** Login again and get a fresh token

### CORS Error

```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:** Update FRONTEND_URL in .env to match your frontend URL

### Paystack Payment Failed

**Check:**

1. PAYSTACK_SECRET_KEY is correct
2. Amount is in Naira (minimum ₦100)
3. Email is valid

---

## 📚 Resources

- [Express.js Docs](https://expressjs.com/)
- [Mongoose Docs](https://mongoosejs.com/)
- [Paystack API](https://paystack.com/docs/api/)
- [JWT Documentation](https://jwt.io/)
- [bcrypt Docs](https://github.com/kelektiv/node.bcrypt.js)

---

## 📞 Support

For issues or questions, contact the development team.

---

**Last Updated:** February 3, 2026  
**Version:** 1.0.0  
**Status:** Production Ready ✅
