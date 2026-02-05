# ⚡ Quick Start - MCAN Backend

## 30-Second Setup

### 1. Install & Run

```bash
npm install
npm run dev
```

### 2. Open Terminal

```bash
curl http://localhost:5000/health
```

Expected: `{"success":true,"message":"Server is running"}`

---

## 🔑 Default Admin Credentials

```
Email: admin@mcan.com
Password: admin123456
```

⚠️ **CHANGE THESE IMMEDIATELY IN PRODUCTION!**

---

## 🚀 Common Tasks

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@mcan.com",
    "password": "admin123456"
  }'
```

Save the `token` from response.

### Get Donations

```bash
curl http://localhost:5000/api/payments/donations \
  -H "Authorization: Bearer <YOUR_TOKEN>"
```

### Submit Contact Form

```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "08012345678",
    "subject": "Test",
    "message": "This is a test message about MCAN"
  }'
```

### Initialize Paystack Payment

```bash
curl -X POST http://localhost:5000/api/payments/paystack/initialize \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Jane Doe",
    "email": "jane@example.com",
    "amount": 5000
  }'
```

Response includes `authorizationUrl` - redirect user there.

---

## 📊 API Quick Reference

| Endpoint                            | Method | Auth | Purpose                |
| ----------------------------------- | ------ | ---- | ---------------------- |
| `/api/auth/login`                   | POST   | ❌   | Admin login            |
| `/api/auth/profile`                 | GET    | ✅   | Get profile            |
| `/api/payments/paystack/initialize` | POST   | ❌   | Start Paystack payment |
| `/api/payments/paystack/verify`     | POST   | ❌   | Verify payment         |
| `/api/payments/bank-transfer`       | POST   | ❌   | Record bank transfer   |
| `/api/payments/donations`           | GET    | ✅   | List donations         |
| `/api/payments/stats`               | GET    | ✅   | Donation stats         |
| `/api/contact`                      | POST   | ❌   | Submit form            |
| `/api/contact/messages`             | GET    | ✅   | Get messages           |

---

## 🔧 Environment Variables

**Minimum Required:**

```env
MONGODB_URI=mongodb://localhost:27017/mcan-backend
JWT_SECRET=your_secret_key
PAYSTACK_SECRET_KEY=sk_live_your_key
PAYSTACK_PUBLIC_KEY=pk_live_your_key
```

---

## 📦 Production Checklist

- [ ] Change default admin password
- [ ] Update JWT_SECRET with strong random key
- [ ] Use MongoDB Atlas instead of local
- [ ] Set NODE_ENV=production
- [ ] Update FRONTEND_URL
- [ ] Enable HTTPS
- [ ] Configure email notifications
- [ ] Setup logging
- [ ] Add backup strategy
- [ ] Monitor API usage

---

## 🆘 Common Issues

| Issue            | Solution                   |
| ---------------- | -------------------------- |
| `ECONNREFUSED`   | Start MongoDB: `mongod`    |
| `Invalid token`  | Login again                |
| `CORS error`     | Check FRONTEND_URL in .env |
| `Payment failed` | Verify Paystack keys       |

---

## 📚 Full Documentation

See `BACKEND_COMPLETE_GUIDE.md` for detailed information.

---

**Ready to code! 🚀**
