/**
 * BACKEND IMPLEMENTATION - Node.js/Express Example
 * Save this as: backend/routes/payments.js
 *
 * SECURITY NOTES:
 * - Never expose FLUTTERWAVE_SECRET_KEY on frontend
 * - Always verify payments on backend before processing
 * - Store transactions in database
 * - Use HTTPS in production
 */

const express = require("express");
const axios = require("axios");
const router = express.Router();

// Environment variables (NEVER expose in frontend)
const FLUTTERWAVE_SECRET_KEY = process.env.FLUTTERWAVE_SECRET_KEY;
const JAIZ_BANK_ACCOUNT = process.env.JAIZ_BANK_ACCOUNT;

/**
 * POST /api/verify-payment
 * Verify Flutterwave payment before processing donation
 */
router.post("/verify-payment", async (req, res) => {
  try {
    const { reference, fullName, email, amount, address } = req.body;

    // Validate input
    if (!reference || !fullName || !email || !amount) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    // Step 1: Verify payment with Flutterwave using backend secret key
    const verificationResponse = await axios.get(
      `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${reference}`,
      {
        headers: {
          Authorization: `Bearer ${FLUTTERWAVE_SECRET_KEY}`,
        },
      },
    );

    const { status, data } = verificationResponse.data;

    // Step 2: Check if payment was successful
    if (status !== "success" || data.status !== "successful") {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    // Step 3: Validate amount matches
    if (data.amount !== parseFloat(amount)) {
      return res.status(400).json({
        success: false,
        message: "Amount mismatch",
      });
    }

    // Step 4: Save transaction to database
    const donation = {
      reference: reference,
      fullName: fullName,
      email: email,
      amount: amount,
      address: address || null,
      paymentStatus: "completed",
      flutterwaveRef: data.reference,
      processedAt: new Date(),
    };

    // TODO: Save 'donation' to your database
    // await DonationModel.create(donation);

    // Step 5: Send confirmation email to donor (optional)
    // await sendConfirmationEmail(email, fullName, amount);

    // Step 6: Return success response
    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      transactionId: reference,
    });
  } catch (error) {
    console.error("Payment verification error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

module.exports = router;

/**
 * SETUP INSTRUCTIONS:
 *
 * 1. Install dependencies:
 *    npm install express axios dotenv
 *
 * 2. Create .env file in backend:
 *    FLUTTERWAVE_SECRET_KEY=sk_live_your_secret_key_here
 *    FLUTTERWAVE_PUBLIC_KEY=pk_live_your_public_key_here
 *    FLUTTERWAVE_WEBHOOK_SECRET=whsec_your_webhook_secret
 *    JAIZ_BANK_ACCOUNT=0009366949
 *    JAIZ_BANK_NAME=Jaiz Bank
 *    JAIZ_ACCOUNT_NAME=MCAN Lodge Project
 *
 * 3. In your main app.js:
 *    const paymentRoutes = require('./routes/payments');
 *    app.use('/api', paymentRoutes);
 *
 * 4. Get your Flutterwave keys from: https://dashboard.flutterwave.com
 *
 * 5. Test with:
 *    curl -X POST http://localhost:3001/api/verify-payment \
 *      -H "Content-Type: application/json" \
 *      -d '{"reference":"your_ref","fullName":"Test","email":"test@example.com","amount":"1000","address":""}'
 */
