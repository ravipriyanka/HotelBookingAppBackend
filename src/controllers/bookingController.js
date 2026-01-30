//bookingController
const { pool } = require("../config/database");

// ================= ADMIN =================
exports.getAllBookings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM bookings ORDER BY created_at DESC"
    );

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("ADMIN BOOKINGS ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch bookings"
    });
  }
};

// ================= USER GET =================
exports.getUserBookings = async (req, res) => {
  try {
    const userId = req.user.uuid;

    const [rows] = await pool.query(`
      SELECT
        id,
        hotel_name,
        location,
        room_type,
        DATEDIFF(check_out_date, check_in_date) AS nights,
        status,
        check_in_date,
        check_out_date,
        guests,
        booking_reference,
        image_url
      FROM bookings
      WHERE user_id = ?
      ORDER BY check_in_date DESC
    `, [userId]);

    const today = new Date();

    const upcoming = [];
    const completed = [];

    rows.forEach(b => {
      const obj = {
        id: b.id.toString(),
        hotelName: b.hotel_name,
        location: b.location,
        roomType: b.room_type,
        nights: b.nights.toString(),
        status: b.status,
        checkIn: new Date(b.check_in_date).toDateString(),
        checkOut: new Date(b.check_out_date).toDateString(),
        checkInDate: new Date(b.check_in_date),
        checkOutDate: new Date(b.check_out_date),
        guests: b.guests,
        bookingId: b.booking_reference,
        image: b.image_url
      };

      if (new Date(b.check_out_date) >= today) {
        upcoming.push(obj);
      } else {
        completed.push(obj);
      }
    });

    res.json({
      success: true,
      upcomingBookingsData: upcoming,
      completedBookingsData: completed
    });

  } catch (error) {
    console.error("USER BOOKINGS ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user bookings"
    });
  }
};

// ================= USER CREATE =================
exports.createBooking = async (req, res) => {
  try {
    const userId = req.user.uuid;

    const {
      hotel_name,
      location,
      room_type,
      check_in_date,
      check_out_date,
      guests,
      booking_reference,
      image_url,
      status,
      amount,              // 🔥 NEW
      transaction_id       // 🔥 NEW
    } = req.body;

    if (
      !hotel_name ||
      !check_in_date ||
      !check_out_date ||
      !guests ||
      !status ||
      !booking_reference
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required booking fields"
      });
    }

    const allowedStatus = ["pending", "confirmed", "cancelled", "failed"];
    if (!allowedStatus.includes(status.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status"
      });
    }

    await pool.query(`
      INSERT INTO bookings
      (
        uuid, user_id, hotel_name, location, room_type,
        check_in_date, check_out_date, guests,
        booking_reference, image_url, status,
        amount, transaction_id
      )
      VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      userId,
      hotel_name,
      location,
      room_type,
      check_in_date,
      check_out_date,
      guests,
      booking_reference,
      image_url,
      status.toLowerCase(),
      amount || null,
      transaction_id || null
    ]);

    res.json({
      success: true,
      message: "Booking stored successfully"
    });

  } catch (error) {
    console.error("CREATE BOOKING ERROR:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Booking reference already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to store booking"
    });
  }
};


// ================= UPDATE STATUS =================
exports.updateBookingAfterTBO = async (req, res) => {
  try {
    const userId = req.user.uuid;

    const {
      booking_reference,
      status,
      tbo_booking_id,
      tbo_confirmation_no,
      tbo_invoice_number,
      tbo_booking_ref_no
    } = req.body;

    if (!booking_reference || !status) {
      return res.status(400).json({
        success: false,
        message: "booking_reference and status are required"
      });
    }

    const allowedStatus = ["confirmed", "cancelled", "failed"];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status"
      });
    }

    const [result] = await pool.query(
      `
      UPDATE bookings
      SET
        status = ?,
        payment_status = 'paid',
        tbo_booking_id = ?,
        tbo_confirmation_no = ?,
        tbo_invoice_number = ?,
        tbo_booking_ref_no = ?
      WHERE booking_reference = ? AND user_id = ?
      `,
      [
        status,
        tbo_booking_id || null,
        tbo_confirmation_no || null,
        tbo_invoice_number || null,
        tbo_booking_ref_no || null,
        booking_reference,
        userId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.json({
      success: true,
      message: "Booking updated after TBO confirmation"
    });

  } catch (error) {
    console.error("UPDATE AFTER TBO ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update booking"
    });
  }
};
