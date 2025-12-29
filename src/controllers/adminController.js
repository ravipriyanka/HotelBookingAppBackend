const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

/* =========================
    ADMIN LOGIN
========================= */
const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  console.log('Admin login attempt:', email);

  if (!email || !password) {
    return res.status(400).json({ 
      success: false,
      message: 'Email and password required' 
    });
  }

  if (
    email !== process.env.ADMIN_EMAIL ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({ 
      success: false,
      message: 'Invalid admin credentials' 
    });
  }

  const token = jwt.sign(
    { email, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  res.json({ 
    success: true, 
    message: 'Login successful',
    data: {
      token,
      admin: {
        name: 'Admin User',
        email: email,
        role: 'Super Admin'
      }
    }
  });
};

/* =========================
    ADMIN HOME
========================= */
const getAdminHome = async (req, res) => {
  try {
    // Get total revenue
    const [[revenue]] = await pool.query(
      "SELECT IFNULL(SUM(amount),0) AS totalRevenue FROM payments WHERE payment_status='paid'"
    );

    // Get total bookings
    const [[bookings]] = await pool.query(
      "SELECT COUNT(*) AS totalBookings FROM bookings"
    );

    // Get today's bookings
    const [[todayBookings]] = await pool.query(
      "SELECT COUNT(*) AS todayBookings FROM bookings WHERE DATE(created_at) = CURDATE()"
    );

    // Get today's revenue
    const [[todayRevenue]] = await pool.query(
      "SELECT IFNULL(SUM(amount),0) AS todayRevenue FROM payments WHERE payment_status='paid' AND DATE(created_at) = CURDATE()"
    );

    // Get active users
    const [[users]] = await pool.query(
      "SELECT COUNT(*) AS activeUsers FROM users WHERE is_active = 1"
    );

    // Get new users today
    const [[newUsers]] = await pool.query(
      "SELECT COUNT(*) AS newUsers FROM users WHERE DATE(created_at) = CURDATE()"
    );

    // Get pending bookings
    const [[pendingBookings]] = await pool.query(
      "SELECT COUNT(*) AS pending FROM bookings WHERE status='pending'"
    );

    // Get recent bookings
    const [recentBookings] = await pool.query(
      `SELECT 
        booking_reference as id,
        hotel_name as hotelName,
        guest_name as guestName,
        check_in_date as checkIn,
        check_out_date as checkOut,
        total_amount as amount,
        status
       FROM bookings
       ORDER BY created_at DESC
       LIMIT 5`
    );

    // Get top hotels (if you have hotels table)
    const [topHotels] = await pool.query(
      `SELECT 
        hotel_name as name,
        COUNT(*) as bookings,
        SUM(total_amount) as revenue
       FROM bookings
       WHERE status = 'confirmed'
       GROUP BY hotel_name
       ORDER BY bookings DESC
       LIMIT 5`
    );

    res.json({
      success: true,
      message: 'Welcome to Admin Dashboard',
      data: {
        admin: {
          name: 'Admin User',
          email: process.env.ADMIN_EMAIL || 'admin@hotel.com',
          role: 'Super Admin'
        },
        dashboard: {
          stats: {
            totalBookings: bookings.totalBookings || 0,
            todayBookings: todayBookings.todayBookings || 0,
            totalRevenue: `₹${revenue.totalRevenue.toLocaleString('en-IN')}`,
            todayRevenue: `₹${todayRevenue.todayRevenue.toLocaleString('en-IN')}`,
            activeUsers: users.activeUsers || 0,
            newUsers: newUsers.newUsers || 0,
            pendingBookings: pendingBookings.pending || 0
          },
          recentBookings: recentBookings,
          topHotels: topHotels,
          notifications: [
            { type: 'booking', message: `${todayBookings.todayBookings} new bookings today`, time: 'Today' },
            { type: 'payment', message: `Revenue: ₹${todayRevenue.todayRevenue.toLocaleString('en-IN')}`, time: 'Today' },
            { type: 'user', message: `${newUsers.newUsers} new users registered`, time: 'Today' }
          ],
          quickLinks: [
            { name: 'All Bookings', url: '/api/admin/bookings', icon: '📋' },
            { name: 'Dashboard Stats', url: '/api/admin/dashboard', icon: '📊' },
            { name: 'Customers', url: '/api/admin/users', icon: '👥' },
            { name: 'Payments', url: '/api/admin/payments', icon: '💰' },
            { name: 'Settings', url: '/api/admin/settings', icon: '⚙️' }
          ]
        }
      }
    });
  } catch (err) {
    console.error('Home error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Failed to load dashboard',
      error: err.message
    });
  }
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
      success: true,
      data: {
        totalRevenue: revenue.totalRevenue,
        activeBookings: active.activeBookings,
        avgStay: '3.2 Days',
        chartData: []
      }
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ 
      success: false,
      message: 'Dashboard error' 
    });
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
        guest_name,
        check_in_date,
        check_out_date,
        status,
        payment_status,
        total_amount,
        created_at
       FROM bookings
       ORDER BY created_at DESC`
    );

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch bookings' 
    });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    await pool.query(
      'UPDATE bookings SET status = ? WHERE id = ?',
      [status, id]
    );

    res.json({ 
      success: true, 
      message: 'Booking status updated' 
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update booking' 
    });
  }
};

const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query('DELETE FROM bookings WHERE id = ?', [id]);

    res.json({ 
      success: true, 
      message: 'Booking deleted' 
    });
  } catch (error) {
    console.error('Delete booking error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to delete booking' 
    });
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

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch users' 
    });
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
      return res.status(404).json({ 
        success: false,
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch user' 
    });
  }
};

const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    if (is_active === undefined) {
      return res.status(400).json({
        success: false,
        message: 'is_active field is required'
      });
    }

    await pool.query(
      'UPDATE users SET is_active = ? WHERE id = ?',
      [is_active, id]
    );

    res.json({ 
      success: true, 
      message: 'User status updated' 
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to update user status' 
    });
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

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to fetch payments' 
    });
  }
};

/* =========================
   EXPORTS
========================= */
module.exports = {
  adminLogin,
  getAdminHome,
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
