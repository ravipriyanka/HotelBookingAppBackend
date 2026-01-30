const { pool } = require("../config/database");

// POST guest details
exports.createGuest = async (req, res) => {
  try {
    const { booking_id, full_name, email, phone, pan_number } = req.body;

    if (!booking_id || !full_name || !email || !phone || !pan_number) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    await pool.query(
  `INSERT INTO guest_details 
   (booking_id, full_name, email, phone, pan_number) 
   VALUES (?, ?, ?, ?, ?)`,
  [booking_id, full_name, email, phone, pan_number]
);


    res.json({
      success: true,
      message: "Guest details saved successfully"
    });

  } catch (error) {
    console.error("CREATE GUEST ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to save guest details"
    });
  }
};

// GET guest by booking
exports.getGuestsByBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    console.log("BOOKING ID:", bookingId);

    const [rows] = await pool.query(
      "SELECT * FROM guest_details WHERE booking_id = ?",
      [bookingId]
    );

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });

  } catch (error) {
    console.error("GET GUEST ERROR FULL:", error.message, error.sqlMessage);
    res.status(500).json({
      success: false,
      message: error.sqlMessage || error.message
    });
  }
};

// UPDATE guest (PUT)
exports.updateGuest = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email, phone, pan_number } = req.body;

    await pool.query(
      `UPDATE guest_details 
       SET full_name=?, email=?, phone=?, pan_number=?
       WHERE id=?`,
      [full_name, email, phone, pan_number, id]
    );

    res.json({
      success: true,
      message: "Guest updated successfully"
    });

  } catch (error) {
    console.error("UPDATE GUEST ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update guest"
    });
  }
};
