const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

/* =========================
    ADMIN LOGIN
========================= */
const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  if (
    email !== process.env.ADMIN_EMAIL ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }

  const token = jwt.sign(
    { email, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  res.json({ success: true, token });
};

/* =========================
    DASHBOARD
========================= */
const getDashboardStats = async (req, res) => {
  try {
    const [[revenue]] = await pool.query(
      "SELECT IFNULL(SUM(amount),0) AS totalRevenue FROM payments WHERE payment_status='paid'"
    );

    const [[active]] = await pool.query(
      "SELECT COUNT(*) AS activeBookings FROM bookings WHERE status='confirmed'"
    );

    res.json({
      totalRevenue: revenue.totalRevenue,
      activeBookings: active.activeBookings,
      avgStay: '3.2 Days',
      chartData: []
    });
  } catch (err) {
    res.status(500).json({ message: 'Dashboard error' });
  }
};

/* =========================
    BOOKINGS (ADMIN)
========================= */
const getAllBookings = async (req, res) => {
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
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await pool.query(
      'UPDATE bookings SET status = ? WHERE id = ?',
      [status, id]
    );

    res.json({ success: true, message: 'Booking status updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update booking' });
  }
};

const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM bookings WHERE id = ?', [id]);

    res.json({ success: true, message: 'Booking deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete booking' });
  }
};

/* =========================
    CUSTOMERS (ADMIN)
========================= */
const getAllUsers = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        id,
        uuid,
        first_name,
        last_name,
        email,
        phone,
        is_active,
        created_at
       FROM users
       ORDER BY created_at DESC`
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

const getUserById = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        id,
        uuid,
        first_name,
        last_name,
        email,
        phone,
        address,
        city,
        country,
        is_active,
        created_at
       FROM users
       WHERE id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user' });
  }
};

/* =========================
    PAYMENTS (ADMIN)
========================= */
const getAllPayments = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        p.id,
        p.payment_reference,
        p.amount,
        p.payment_status,
        p.payment_method,
        p.created_at,
        b.booking_reference,
        b.hotel_name
      FROM payments p
      JOIN bookings b ON p.booking_id = b.id
      ORDER BY p.created_at DESC`
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch payments' });
  }
};

//  Enable / Disable user (ADMIN)
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    await pool.query(
      'UPDATE users SET is_active = ? WHERE id = ?',
      [is_active, id]
    );

    res.json({ success: true, message: 'User status updated' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user status' });
  }
};
/* =========================
   EXPORTS
========================= */
module.exports = {
  adminLogin,
  getDashboardStats,

  // bookings
  getAllBookings,
  updateBookingStatus,
  deleteBooking,

  // users
  getAllUsers,
  getUserById,
  updateUserStatus,

  // payments
  getAllPayments
};
