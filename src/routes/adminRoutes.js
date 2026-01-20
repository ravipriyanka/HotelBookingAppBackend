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
//booking route
const bookingRoutes = require('./bookingRoutes');


// ==================== DASHBOARD ====================
// GET /api/admin/dashboard
router.get('/dashboard', authenticateAdmin, adminController.getDashboardStats);

// ==================== HOME (ADD THIS) ====================
router.get('/home', adminController.getAdminHome); 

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
/// 👤 Users
router.get('/users', authenticateAdmin, adminController.getAllUsers);
router.get('/users/:id', authenticateAdmin, adminController.getUserById);
router.put('/users/:id/status', authenticateAdmin, adminController.updateUserStatus);



// ==================== PAYMENTS ====================
// GET /api/admin/payments
router.get('/payments', authenticateAdmin, adminController.getAllPayments);

//booking routes
router.use('/bookings', bookingRoutes);


// ==================== EXPORT ====================
module.exports = router;
