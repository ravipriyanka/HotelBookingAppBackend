const razorpay = require('../config/razorpay');
const crypto = require('crypto');

const paymentController = {
  // CREATE RAZORPAY ORDER
  createOrder: async (req, res) => {
    try {
      const { amount } = req.body;

      if (!amount || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Valid amount is required"
        });
      }

      const options = {
        amount: amount * 100, // paise
        currency: "INR",
        receipt: "receipt_" + Date.now(),
      };

      const order = await razorpay.orders.create(options);

      res.json({
        success: true,
        order,
      });
    } catch (error) {
      console.error("Order Error:", error);
      res.status(500).json({
        success: false,
        message: "Order creation failed",
        error: error.message
      });
    }
  },

  // VERIFY RAZORPAY PAYMENT
  verifyPayment: (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: "Missing Razorpay payment details"
        });
      }

      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

      if (expectedSignature === razorpay_signature) {
        res.json({ 
          success: true, 
          message: "Payment Verified" 
        });
      } else {
        res.status(400).json({ 
          success: false, 
          message: "Invalid Signature" 
        });
      }
    } catch (error) {
      console.error("Verify Error:", error);
      res.status(500).json({
        success: false,
        message: "Verification failed"
      });
    }
  }
};

module.exports = paymentController;
