const razorpay = require("../config/razorpay");
const crypto = require("crypto");
const { pool } = require("../config/database");
const { v4: uuidv4 } = require("uuid");

const paymentController = {

  // ================= CREATE ORDER =================
  createOrder: async (req, res) => {
    try {
      const { amount, currency, booking_id } = req.body;

      if (!amount || !booking_id) {
        return res.status(400).json({
          success: false,
          message: "amount and booking_id required"
        });
      }

      const options = {
        amount: Math.round(amount * 100),
        currency: currency || "INR",
        receipt: "booking_" + booking_id
      };

      const order = await razorpay.orders.create(options);

      await pool.query(
        `INSERT INTO payments 
         (uuid, booking_id, payment_reference, amount, currency, payment_status) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          uuidv4(),
          booking_id,
          order.id,
          amount,
          currency || "INR",
          "pending"
        ]
      );

      res.json({
        success: true,
        message: "Order created",
        order
      });

    } catch (error) {
      console.error("CREATE ORDER ERROR:", error);
      res.status(500).json({
        success: false,
        message: "Order creation failed",
        error: error.message
      });
    }
  },

  // ================= VERIFY PAYMENT =================
  verifyPayment: async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      const body = razorpay_order_id + "|" + razorpay_payment_id;

      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: "Invalid signature"
        });
      }

      await pool.query(
        `UPDATE payments 
         SET transaction_id=?, payment_status=? 
         WHERE payment_reference=?`,
        [razorpay_payment_id, "paid", razorpay_order_id]
      );

      res.json({
        success: true,
        message: "Payment verified successfully"
      });

    } catch (error) {
      console.error("VERIFY ERROR:", error);
      res.status(500).json({
        success: false,
        message: "Verification failed",
        error: error.message
      });
    }
  },

  // ================= PAYMENT HISTORY =================
  getPaymentHistory: async (req, res) => {
    try {
      const { bookingId } = req.params;

      const [rows] = await pool.query(
        `SELECT * FROM payments 
         WHERE booking_id = ? 
         ORDER BY created_at DESC`,
        [bookingId]
      );

      res.json({
        success: true,
        count: rows.length,
        data: rows
      });

    } catch (error) {
      console.error("HISTORY ERROR:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch payment history"
      });
    }
  }

};

module.exports = paymentController;
