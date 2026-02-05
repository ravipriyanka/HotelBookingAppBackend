const razorpay = require("../config/razorpay");
const crypto = require("crypto");
const { pool } = require("../config/database");

// ================= CREATE ORDER =================
exports.createOrder = async (req, res) => {
  try {
    const { amount, booking_id } = req.body;

    if (!amount || !booking_id) {
      return res.status(400).json({
        success: false,
        message: "amount and booking_id required"
      });
    }

    const options = {
      amount: Math.round(amount * 100), // paise
      currency: "INR",
      receipt: "booking_" + booking_id
    };

    const order = await razorpay.orders.create(options);

    await pool.query(
      "INSERT INTO payments (booking_id, order_id, amount, currency, status) VALUES (?, ?, ?, ?, ?)",
      [booking_id, order.id, amount, "INR", "CREATED"]
    );

    return res.json({
      success: true,
      order
    });

  } catch (error) {
    console.error("CREATE ORDER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Order creation failed"
    });
  }
};

// ================= VERIFY PAYMENT =================
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      console.log("EXPECTED:", expectedSignature);
      console.log("RECEIVED:", razorpay_signature);
      
    

      return res.status(400).json({
        success: false,
        message: "Invalid signature"
      });
    }

    await pool.query(
      "UPDATE payments SET payment_id=?, signature=?, status=? WHERE order_id=?",
      [razorpay_payment_id, razorpay_signature, "SUCCESS", razorpay_order_id]
    );

    return res.json({
      success: true,
      message: "Payment verified successfully"
    });

  } catch (error) {
    console.error("VERIFY ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Verification failed"
    });
  }
};

// ================= PAYMENT HISTORY =================
exports.getPaymentHistory = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const [rows] = await pool.query(
      "SELECT * FROM payments WHERE booking_id=? ORDER BY created_at DESC",
      [bookingId]
    );

    return res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error("HISTORY ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch history"

    });
  }
};
