const express = require('express');
const router = express.Router();

// ==================== CONTROLLER ====================
const adminController = require('../controllers/adminController');

// ==================== MIDDLEWARE ====================
const { authenticateAdmin } = require('../middleware/adminAuth');

// ==================== DEBUG (VERY IMPORTANT) ====================
console.log('✅ Admin routes loaded');

// ==================== AUTH ====================
// POST /api/admin/login
router.post('/login', adminController.adminLogin);

// ==================== DASHBOARD ====================
// GET /api/admin/dashboard
router.get('/dashboard', authenticateAdmin, adminController.getDashboardStats);

// ==================== BOOKINGS ====================
// GET /api/admin/bookings
router.get('/bookings', authenticateAdmin, adminController.getAllBookings);

// PUT /api/admin/bookings/:id/status
router.put(
  '/bookings/:id/status',
  authenticateAdmin,
  adminController.updateBookingStatus
);

// DELETE /api/admin/bookings/:id
router.delete(
  '/bookings/:id',
  authenticateAdmin,
  adminController.deleteBooking
);

// ==================== USERS ====================
// GET /api/admin/users
router.get('/users', authenticateAdmin, adminController.getAllUsers);

// GET /api/admin/users/:id
router.get('/users/:id', authenticateAdmin, adminController.getUserById);

// ==================== PAYMENTS ====================
// GET /api/admin/payments
router.get('/payments', authenticateAdmin, adminController.getAllPayments);

// ==================== EXPORT ====================
module.exports = router;
