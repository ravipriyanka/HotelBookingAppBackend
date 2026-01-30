const express = require('express');
const router = express.Router();

// GET /api/home - Public Home Page
router.get('/home', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Hotel Booking API',
    data: {
      appName: 'GoodWeeks Hotel Booking',
      version: '1.0.0',
      description: 'Complete hotel booking and management system',
      features: [
        'Hotel Search & Booking',
        'User Authentication',
        'Payment Integration',
        'Admin Dashboard',
        'TBO Hotel Integration',
        'Google Maps Integration'
      ],
      endpoints: {
        auth: '/api/auth',
        hotels: '/api/hotels',
        bookings: '/api/bookings',
        payments: '/api/payment',
        admin: '/api/admin'
      },
      contact: {
        email: 'support@goodweeks.com',
        website: 'https://goodweeks.com'
      }
    }
  });
});



module.exports = router;

