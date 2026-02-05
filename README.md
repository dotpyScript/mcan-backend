# MCAN Rivers State - Backend API

> A secure, production-ready Node.js/Express backend for the MCAN Rivers State web application with TypeScript, MongoDB, JWT authentication, and Flutterwave integration.

## ✨ Features

- 🔐 **Admin Authentication** - JWT-based with bcrypt password encryption
- 💳 **Payment Processing** - Flutterwave integration + Bank transfer support
- 📧 **Contact Management** - Form submissions with admin responses
- 💾 **MongoDB** - Mongoose ODM with proper schemas
- 🛡️ **Security** - Helmet, CORS, Rate Limiting, Input Validation
- 📝 **TypeScript** - Full type safety
- 🚀 **Production Ready** - Error handling, logging, structured code
- ⚡ **Development Mode** - Auto-reload with ts-node-dev

## 🚀 Quick Start

### Prerequisites

- Node.js 14+ & npm
- MongoDB (local or Atlas)
- Flutterwave account (for payments)

### Installation

```bash
# Install dependencies
npm install

# Create .env file (copy from .env.example)
cp .env.example .env

# Update .env with your credentials
# - MONGODB_URI
# - JWT_SECRET
# - FLUTTERWAVE_SECRET_KEY & FLUTTERWAVE_PUBLIC_KEY

# Start development server
npm run dev
```

Server runs on `http://localhost:5000`

## 📊 API Documentation

### Authentication

```
POST   /api/auth/login           - Admin login
GET    /api/auth/profile         - Get profile (protected)
PUT    /api/auth/password        - Update password (protected)
POST   /api/auth/logout          - Logout (protected)
```

### Payments

```
POST   /api/payments/flutterwave/initialize   - Start Flutterwave payment
POST   /api/payments/flutterwave/verify       - Verify payment
POST   /api/payments/bank-transfer         - Record bank transfer
GET    /api/payments/donations             - List donations (protected)
GET    /api/payments/donations/:id         - Get donation (protected)
GET    /api/payments/stats                 - Stats (protected)
```

### Contact

```
POST   /api/contact                        - Submit form
GET    /api/contact/messages               - Get messages (protected)
GET    /api/contact/:id                    - Get message (protected)
PUT    /api/contact/:id/respond            - Send response (protected)
DELETE /api/contact/:id                    - Delete message (protected)
GET    /api/contact/stats                  - Stats (protected)
```

## 🔐 Default Credentials

```
Email: admin@mcan.com
Password: admin123456
```

⚠️ Change immediately in production!

## 📁 Project Structure

```
src/
├── app.ts                 - Express app setup
config/
├── authMiddleware.ts      - JWT verification
├── database.ts            - MongoDB connection
├── validation.ts          - Input validation
└── utils.ts               - Helper functions
models/
├── Admin.ts               - Admin schema (bcrypt)
├── Donation.ts            - Donation records
├── Contact.ts             - Contact submissions
├── User.ts                - User profiles
└── Transaction.ts         - Transaction history
controllers/
├── authController.ts      - Auth logic
├── paymentController.ts   - Payment logic
└── contactController.ts   - Contact logic
routes/
├── authRoutes.ts          - Auth endpoints
├── paymentRoutes.ts       - Payment endpoints
└── contactRoutes.ts       - Contact endpoints
```

## 🔒 Security Features

✅ **Password Encryption** - Bcrypt with 10 salt rounds  
✅ **JWT Tokens** - 7-day expiration (configurable)  
✅ **Security Headers** - Helmet middleware  
✅ **CORS Protection** - Restricted to frontend URL  
✅ **Rate Limiting** - 100/15min (general), 5/15min (auth), 10/min (payments)  
✅ **Input Validation** - Express-validator on all endpoints  
✅ **XSS Protection** - Input sanitization

## 💳 Flutterwave Integration

1. Get keys from [Flutterwave Dashboard](https://dashboard.flutterwave.com)
2. Add to `.env`:
   ```
   FLUTTERWAVE_SECRET_KEY=sk_live_xxx
   FLUTTERWAVE_PUBLIC_KEY=pk_live_xxx
   FLUTTERWAVE_WEBHOOK_SECRET=whsec_xxx
   ```
3. Frontend initializes payment, backend verifies

## 🧪 Testing

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@mcan.com","password":"admin123456"}'
```

### Submit Contact

```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "08012345678",
    "subject": "Test",
    "message": "This is a test message"
  }'
```

## 📈 Production Deployment

1. **Security**
   - Change admin password
   - Generate strong JWT_SECRET
   - Update FRONTEND_URL
   - Enable HTTPS

2. **Database**
   - Use MongoDB Atlas
   - Enable backups
   - Configure connection pooling

3. **Environment**
   - Set NODE_ENV=production
   - Configure proper logging
   - Setup monitoring

4. **Monitoring**
   - Monitor API usage
   - Track failed payments
   - Alert on errors

## 🛠️ Available Scripts

```bash
npm run dev      # Start development server (with auto-reload)
npm run build    # Compile TypeScript
npm start        # Start production server
npm run lint     # Run ESLint
npm test         # Run tests
```

## 📚 Documentation

- **[BACKEND_COMPLETE_GUIDE.md](./BACKEND_COMPLETE_GUIDE.md)** - Detailed setup & API docs
- **[QUICK_START_BACKEND.md](./QUICK_START_BACKEND.md)** - Quick reference
- **[BACKEND_SECURITY_SETUP.md](./BACKEND_SECURITY_SETUP.md)** - Security configuration

## 🆘 Troubleshooting

| Issue                      | Solution                                     |
| -------------------------- | -------------------------------------------- |
| MongoDB connection failed  | Start MongoDB: `mongod` or check MONGODB_URI |
| Cannot find module errors  | Run: `npm install`                           |
| Port 5000 in use           | Change PORT in .env                          |
| Token expired              | Login again to get new token                 |
| Flutterwave payment failed | Verify FLUTTERWAVE_SECRET_KEY is correct     |

## 🔗 Frontend Integration

See [BACKEND_COMPLETE_GUIDE.md](./BACKEND_COMPLETE_GUIDE.md#-frontend-integration) for React integration examples.

## 📝 License

MIT

## 👥 Team

- MCAN Rivers State Development Team

## 📞 Support

For issues, questions, or improvements, contact the development team.

---

**Status:** ✅ Production Ready  
**Version:** 1.0.0  
**Last Updated:** February 3, 2026
