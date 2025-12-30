const express = require('express');
const router = express.Router();
const tboController = require('./tboController');

console.log('✅ TBO Routes loaded');

// Middleware to log ALL requests to /api/tbo
router.use((req, res, next) => {
  console.log('🔔 TBO Route Hit!');
  console.log('Method:', req.method);
  console.log('Path:', req.path);
  console.log('Body:', req.body);
  next();
});

// Test endpoint
router.post('/test', (req, res) => {
  console.log('✅ Test endpoint reached!');
  res.json({
    success: true,
    message: 'TBO test route is working!',
    receivedData: req.body
  });
});

// TBO Authenticate
router.post('/authenticate', tboController.authenticateTBO);

// Single Hotel Search
router.post('/search', tboController.searchHotels);

// Multiple Hotels Search
router.post('/search-multiple', tboController.searchMultipleHotels);

// TBO Logout
router.post('/logout', tboController.logout);

// Getagencybalance
router.post('/get-agency-balance', tboController.getAgencyBalance);


module.exports = router;
