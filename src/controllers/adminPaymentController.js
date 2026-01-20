const db = require('../config/database');

exports.getPayments = async (req, res) => {
  try {
    console.log("Fetching payments from DB...");

    const [rows] = await db.query("SELECT * FROM payments");

    console.log("Payments fetched:", rows.length);

    res.json({
      success: true,
      total: rows.length,
      data: rows
    });

  } catch (err) {
    console.log("ADMIN PAYMENT SQL ERROR:", err);

    res.status(500).json({
      success: false,
      message: "Failed to fetch payments",
      error: err.message,
      sqlMessage: err.sqlMessage
    });
  }
};
