# Payment Gateway Update: Paystack → Flutterwave

## Summary

Successfully migrated the MCAN backend payment system from **Paystack** to **Flutterwave**.

## Date

February 5, 2026

---

## Files Updated

### Core Implementation Files

1. **`.env.example`**
   - Replaced `PAYSTACK_SECRET_KEY` and `PAYSTACK_PUBLIC_KEY` with:
     - `FLUTTERWAVE_SECRET_KEY`
     - `FLUTTERWAVE_PUBLIC_KEY`
     - `FLUTTERWAVE_WEBHOOK_SECRET`

2. **`src/controllers/paymentController.ts`**
   - Renamed `initializePaystackPayment()` → `initializeFlutterwavePayment()`
   - Renamed `verifyPaystackPayment()` → `verifyFlutterwavePayment()`
   - Updated API endpoints:
     - Paystack: `https://api.paystack.co/transaction/initialize`
     - Flutterwave: `https://api.flutterwave.com/v3/payments`
   - Updated verification endpoint:
     - Paystack: `/transaction/verify/{reference}`
     - Flutterwave: `/v3/transactions/verify_by_reference?tx_ref={reference}`
   - Updated request/response field mappings
   - Changed amount handling (Flutterwave uses direct NGN amount, not kobo conversion)

3. **`src/routes/paymentRoutes.ts`**
   - Updated route paths from `/paystack/*` → `/flutterwave/*`
   - Changed function imports from Paystack to Flutterwave functions
   - Updated validation function from `validatePaystackPayment` → `validateFlutterwavePayment`
   - Updated reference generator from `generatePaystackReference` → `generateFlutterwaveReference`

4. **`src/config/validation.ts`**
   - Renamed `validatePaystackPayment` → `validateFlutterwavePayment`
   - Updated payment method enum: `'paystack'` → `'flutterwave'`

5. **`src/config/utils.ts`**
   - Renamed `generatePaystackReference()` → `generateFlutterwaveReference()`
   - Updated comments referencing Paystack

6. **`src/models/Donation.ts`**
   - Updated interface to use Flutterwave fields:
     - `paystackReference` → `flutterwaveReference`
     - `paystackAuthorizationUrl` → `flutterwavePaymentLink`
   - Updated enum: `'paystack'` → `'flutterwave'`
   - Updated MongoDB indexes to reference Flutterwave

7. **`src/models/Transaction.ts`**
   - Updated payment gateway enum: `'paystack'` → `'flutterwave'`

8. **`src/app.ts`**
   - Updated rate limiter path from `/paystack/verify` → `/flutterwave/verify`

### Declaration Files (.d.ts)

- `src/controllers/paymentController.d.ts`
- `src/config/validation.d.ts`
- `src/config/utils.d.ts`
- `src/models/Donation.d.ts`
- `src/models/Transaction.d.ts`

### JavaScript Compiled Files

- `src/routes/paymentRoutes.js` (updated route definitions)

### Documentation Files

1. **`README.md`**
   - Updated description from Paystack to Flutterwave integration
   - Updated feature list
   - Updated prerequisites
   - Updated environment variable documentation
   - Updated API endpoint documentation
   - Added Flutterwave section with dashboard link
   - Updated troubleshooting guide

2. **`START_BUILDING.md`**
   - Updated project scope features
   - Updated API endpoints documentation
   - Updated testing checklist
   - Updated architecture diagram references
   - Updated helpful links

3. **`BACKEND_PAYMENT_SETUP.js`**
   - Updated example implementation code
   - Changed API endpoints to Flutterwave
   - Updated verification logic
   - Updated setup instructions and environment variables

---

## Key Technical Changes

### API Integration Changes

**Paystack:**

```typescript
const response = await axios.post(
  "https://api.paystack.co/transaction/initialize",
  paystackData,
  paystackConfig,
);
```

**Flutterwave:**

```typescript
const response = await axios.post(
  "https://api.flutterwave.com/v3/payments",
  flutterwaveData,
  flutterwaveConfig,
);
```

### Amount Handling

- **Paystack**: Amount converted to kobo (multiply by 100)

  ```typescript
  amount: Math.round(amount * 100); // Convert to kobo
  ```

- **Flutterwave**: Direct NGN amount
  ```typescript
  amount: amount; // Direct NGN value
  ```

### Verification Logic

- **Paystack**: Check `data.status === "success"`
- **Flutterwave**: Check `response.data.status === "success"` AND `data.status === "successful"`

---

## Environment Variables Update

### Before

```env
PAYSTACK_SECRET_KEY=sk_live_your_paystack_secret_key
PAYSTACK_PUBLIC_KEY=pk_live_your_paystack_public_key
```

### After

```env
FLUTTERWAVE_SECRET_KEY=sk_live_your_flutterwave_secret_key
FLUTTERWAVE_PUBLIC_KEY=pk_live_your_flutterwave_public_key
FLUTTERWAVE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

---

## API Endpoint Changes

| Old Endpoint                             | New Endpoint                                |
| ---------------------------------------- | ------------------------------------------- |
| `POST /api/payments/paystack/initialize` | `POST /api/payments/flutterwave/initialize` |
| `POST /api/payments/paystack/verify`     | `POST /api/payments/flutterwave/verify`     |

---

## Database Updates Required

If migrating from existing Paystack data:

1. Back up existing `donations` collection
2. Run migration script to rename fields:
   - `paystackReference` → `flutterwaveReference`
   - `paystackAuthorizationUrl` → `flutterwavePaymentLink`
3. Update `paymentMethod` enum values
4. Re-index database collections

---

## Testing Checklist

- [ ] Update `.env` with Flutterwave credentials
- [ ] Test initialize payment endpoint
- [ ] Test payment verification
- [ ] Test webhook handling
- [ ] Test error scenarios
- [ ] Update frontend integration code
- [ ] Test end-to-end payment flow
- [ ] Verify database operations

---

## Next Steps

1. **Setup Flutterwave Account**: https://dashboard.flutterwave.com
2. **Get API Keys**: Retrieve Secret and Public keys from dashboard
3. **Update Environment**: Add Flutterwave credentials to `.env`
4. **Test Sandbox**: Use Flutterwave sandbox keys before going live
5. **Update Frontend**: Update payment initialization code in React frontend
6. **Deploy**: Deploy updated backend and frontend

---

## Rollback Information

To revert to Paystack:

1. Revert TypeScript and JavaScript files from version control
2. Restore previous `.env` configuration
3. Revert database changes or restore from backup

---

## Support

For Flutterwave API documentation: https://flutterwave.com/en-us/developers
For integration issues, refer to `BACKEND_PAYMENT_SETUP.js` for implementation examples.

---

**Status**: ✅ Update Complete
**Version**: 2.0.0 (Flutterwave)
**Last Updated**: February 5, 2026
