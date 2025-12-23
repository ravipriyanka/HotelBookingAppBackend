const express = require('express');
const router = express.Router();
const { authenticateAdmin } = require('../middleware/adminAuth');
const bookingController = require('../controllers/bookingController');

router.get('/', authenticateAdmin, bookingController.getAllBookings);
router.get('/:id', authenticateAdmin, bookingController.getBookingById);
router.put('/:id/status', authenticateAdmin, bookingController.updateBookingStatus);

module.exports = router;
