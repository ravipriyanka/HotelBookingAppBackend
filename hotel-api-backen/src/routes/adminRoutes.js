const express = require('express');
const router = express.Router();
//AdminController
const adminController = require('../controllers/adminController');
//Authentication Part
const { authenticateAdmin } = require('../middleware/adminAuth');

// 🔐 Admin Auth
router.post('/login', adminController.adminLogin);

// 📊 Dashboard
router.get('/dashboard', authenticateAdmin, adminController.getDashboardStats);

// 📦 Bookings
router.get('/bookings', authenticateAdmin, adminController.getAllBookings);
router.put('/bookings/:id/status', authenticateAdmin, adminController.updateBookingStatus);
router.delete('/bookings/:id', authenticateAdmin, adminController.deleteBooking);

// 👤 Users
router.get('/users', authenticateAdmin, adminController.getAllUsers);
router.get('/users/:id', authenticateAdmin, adminController.getUserById);

// 💳 Payments
router.get('/payments', authenticateAdmin, adminController.getAllPayments);

module.exports = router;
