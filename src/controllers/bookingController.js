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
      status
    } = req.body;

    if (!hotel_name || !check_in_date || !check_out_date || !guests || !status) {
      return res.status(400).json({
        success: false,
        message: "Missing required booking fields"
      });
    }

    // Allow ONLY confirmed or cancelled
    const allowedStatus = ["confirmed", "cancelled"];

    if (!allowedStatus.includes(status.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Status must be either 'confirmed' or 'cancelled'"
      });
    }

    const bookingStatus = status.toLowerCase();

    await pool.query(`
      INSERT INTO bookings
      (uuid, user_id, hotel_name, location, room_type, check_in_date, check_out_date, guests, booking_reference, image_url, status)
      VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
      bookingStatus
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


//cancel booking
// exports.cancelBooking = async (req, res) => {
//   try {
//     const userId = req.user.uuid;
//     const { booking_reference } = req.body;

//     if (!booking_reference) {
//       return res.status(400).json({
//         success: false,
//         message: "Booking reference is required"
//       });
//     }

//     const [result] = await pool.query(`
//       UPDATE bookings
//       SET status = 'cancelled'
//       WHERE booking_reference = ? AND user_id = ?
//     `, [booking_reference, userId]);

//     if (result.affectedRows === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Booking not found or not authorized"
//       });
//     }

//     res.json({
//       success: true,
//       message: "Booking cancelled successfully"
//     });

//   } catch (error) {
//     console.error("CANCEL BOOKING ERROR:", error);
//     res.status(500).json({
//       success: false,
//       message: "Failed to cancel booking"
//     });
//   }
// };


