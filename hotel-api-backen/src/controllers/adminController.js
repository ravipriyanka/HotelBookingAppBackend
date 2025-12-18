const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// 🔐 Admin Login
const adminLogin = async (req, res) => {
  const { email, password } = req.body;

  // Simple static admin check (can be DB later)
  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: 'Invalid admin credentials' });
  }

  const token = jwt.sign(
    { email, role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  res.json({
    success: true,
    token
  });
};

// 📊 Dashboard Stats
const getDashboardStats = async (req, res) => {
  // Replace with real DB logic later
  res.json({
    totalRevenue: 1250000,
    activeBookings: 42,
    avgStay: '3.2 Days',
    chartData: []
  });
};

// 📦 Bookings
const getAllBookings = async (req, res) => {
  // Example placeholder
  res.json([]);
};

const updateBookingStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  res.json({
    success: true,
    message: `Booking ${id} updated to ${status}`
  });
};

const deleteBooking = async (req, res) => {
  const { id } = req.params;

  res.json({
    success: true,
    message: `Booking ${id} deleted`
  });
};

// 👤 Users
const getAllUsers = async (req, res) => {
  const users = await User.find({}, '-password');
  res.json(users);
};

const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id, '-password');
  if (!user) return res.status(404).json({ message: 'User not found' });

  res.json(user);
};

// 💳 Payments
const getAllPayments = async (req, res) => {
  res.json([]);
};

module.exports = {
  adminLogin,
  getDashboardStats,
  getAllBookings,
  updateBookingStatus,
  deleteBooking,
  getAllUsers,
  getUserById,
  getAllPayments
};
