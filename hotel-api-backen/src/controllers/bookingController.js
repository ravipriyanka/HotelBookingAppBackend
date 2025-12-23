const { pool } = require('../config/database');

console.log(' BookingController DB_NAME =', process.env.DB_NAME);

// GET all bookings (ADMIN)
exports.getAllBookings = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        id,
        booking_reference,
        hotel_name,
        check_in_date,
        check_out_date,
        status,
        payment_status,
        total_amount,
        created_at
       FROM bookings
       ORDER BY created_at DESC`
    );

    res.json(rows);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

// GET booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM bookings WHERE id = ?',
      [req.params.id]
    );

    res.json(rows[0] || {});
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch booking' });
  }
};

// UPDATE booking status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    await pool.query(
      'UPDATE bookings SET status = ? WHERE id = ?',
      [status, req.params.id]
    );

    res.json({ message: 'Booking status updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status' });
  }
};
