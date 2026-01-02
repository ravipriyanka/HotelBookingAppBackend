const express = require('express');
const cors = require('cors');
require('dotenv').config();

const config = require('./config/config');
const { testConnection } = require('./config/database');
const { createUsersTable } = require('./models/userModel');

// Import routes
const googleRoutes = require('./routes/googleRoutes');
const tboRoutes = require("./tbo/tboRoutes");
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const homeRoutes = require('./routes/homeRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const adminPaymentRoutes = require('./routes/adminPaymentRoutes');
const customerRoutes = require('./routes/customerRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const supportRoutes = require('./routes/supportRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

const app = express();

// ==================== MIDDLEWARE (MUST BE FIRST!) ====================
// CORS configuration
app.use(cors({
  origin: '*', // Allow all origins for now
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser middleware - CRITICAL!
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Debug middleware - See all incoming requests
app.use((req, res, next) => {
  console.log('========================================');
  console.log(' Incoming Request');
  console.log('Time:', new Date().toISOString());
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Headers:', JSON.stringify(req.headers, null, 2));
  
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    console.log(' Body:', JSON.stringify(req.body, null, 2));
  }
  
  console.log('========================================');
  next();
});

// ==================== ROOT ROUTES ====================

// Home route - API Documentation (ROOT)
app.get('/', (req, res) => {
  res.json({
    message: ' Hotel API is running!',
    version: '1.0.0',
    endpoints: {
      home: 'GET /api/home',
      auth: {
        '1. Register (Email)': 'POST /api/auth/register/email',
        '2. Login (Email)': 'POST /api/auth/login/email',
        '3. Send OTP': 'POST /api/auth/send-otp',
        '4. Verify OTP': 'POST /api/auth/verify-otp',
        '5. Forgot Password': 'POST /api/auth/forgot-password',
        '6. Resend Verification': 'POST /api/auth/resend-verification',
        '7. Logout': 'POST /api/auth/logout',
        '8. Get Current User': 'GET /api/auth/me'
      },
      admin: {
        '1. Login': 'POST /api/admin/login',
        '2. Home': 'GET /api/admin/home',
        '3. Dashboard': 'GET /api/admin/dashboard',
        '4. Bookings': 'GET /api/admin/bookings',
        '5. Users': 'GET /api/admin/users',
        '6. Payments': 'GET /api/admin/payments'
      },
      profile: {
        '1. Get Profile': 'GET /api/profile',
        '2. Update Profile': 'PUT /api/profile',
        '3. Update Email': 'PUT /api/profile/email',
        '4. Update Phone': 'PUT /api/profile/phone',
        '5. Delete Account': 'DELETE /api/profile',
        '6. Get Settings': 'GET /api/profile/settings',
        '7. Update Settings': 'PUT /api/profile/settings'
      },
      google: {
        '1. Home Dashboard': 'GET /api/google/home',
        '2. Search Hotels': 'GET /api/google/search',
        '3. Autocomplete': 'GET /api/google/autocomplete',
        '4. Hotel Details': 'GET /api/google/details/:placeId',
        '5. Nearby Hotels': 'GET /api/google/nearby',
        '6. Get Photo': 'GET /api/google/photo',
        '7. Get Offers': 'GET /api/google/offers'
      },
      tbo: {
        '1. Search Hotels': 'POST /api/tbo/search',
        '2. Hotel Details': 'POST /api/tbo/details',
        '3. Room Selection': 'POST /api/tbo/rooms',
        '4. Pre-Book': 'POST /api/tbo/prebook',
        '5. Confirm Booking': 'POST /api/tbo/book',
        '6. Cancel Booking': 'POST /api/tbo/cancel',
        '7. Booking Details': 'GET /api/tbo/booking/:bookingId',
        '8. Get Cities': 'GET /api/tbo/cities/:countryCode',
        '9. Get Countries': 'GET /api/tbo/countries'
      }
    },
    totalEndpoints: 35
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    time: new Date(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ==================== PUBLIC ROUTES (NO AUTH) ====================
app.use('/api', homeRoutes);
app.use('/api/google', googleRoutes);
app.use("/api/tbo", tboRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', notificationRoutes);
app.use('/api', bookingRoutes); 

// ==================== PROTECTED ROUTES ====================
app.use('/api/profile', profileRoutes);
app.use('/api/payment', paymentRoutes);

// ==================== ADMIN ROUTES ====================
app.use('/api/admin', adminRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/admin/bookings', bookingRoutes);
app.use('/api/admin/payments', adminPaymentRoutes);
app.use('/api/admin/customers', customerRoutes);
app.use('/api/admin/settings', settingsRoutes);
app.use('/api/admin/support', supportRoutes);
app.use('/api/admin/reviews', reviewRoutes);

// ==================== ERROR HANDLERS ====================

// 404 handler - Must be after all routes
app.use('*', (req, res) => {
  console.log(' 404 - Route not found:', req.method, req.originalUrl);
  res.status(404).json({ 
    success: false, 
    message: 'Route not found',
    requestedUrl: req.originalUrl,
    method: req.method
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.log(' Error Handler Triggered');
  console.log('Error:', err.message);
  console.log('Stack:', err.stack);
  
  res.status(err.status || 500).json({ 
    success: false, 
    message: err.message || 'Something went wrong', 
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// ==================== START SERVER ====================
const startServer = async () => {
  try {
    console.log('🔄 Starting server...');
    
    // Test database connection
    console.log('Testing database connection...');
    await testConnection();
    console.log(' Database connected');

    // Create tables
    console.log(' Creating tables...');
    await createUsersTable();
    console.log(' Tables created');

    // Start server (local development only)
    if (process.env.NODE_ENV !== 'production') {
      const PORT = config.port || 3000;
      app.listen(PORT, () => {
        console.log('\n' + '='.repeat(50));
        console.log(` Server running on http://localhost:${PORT}`);
        console.log(` API Docs: http://localhost:${PORT}`);
        console.log(` Home: http://localhost:${PORT}/api/home`);
        console.log(` Health: http://localhost:${PORT}/health`);
        console.log(` Register: POST http://localhost:${PORT}/api/auth/register/email`);
        console.log('='.repeat(50) + '\n');
        console.log(' Server ready to accept requests!');
        console.log(' Watching for incoming requests...\n');
        console.log('Watching for incoming requests...\n')
      });
    }
    
  } catch (error) {
    console.error(' Failed to start server:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
};

startServer();


// Export for Vercel
module.exports = app;
