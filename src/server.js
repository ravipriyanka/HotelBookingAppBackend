const express = require('express');
const cors = require('cors');
require('dotenv').config();

const config = require('./config/config');
const { testConnection } = require('./config/database');
const { createUsersTable } = require('./models/userModel');

// ==================== IMPORT ROUTES ====================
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
const savedRoutes = require('./routes/savedRoutes');
const guestRoutes = require('./routes/guestRoutes');
const invoiceRoutes = require('./routes/invoice.routes');

const path = require('path');

const app = express();

// ==================== MIDDLEWARE ====================
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==================== DEBUG LOGGER ====================
app.use((req, res, next) => {
  console.log('========================================');
  console.log(' Incoming Request');
  console.log('Time:', new Date().toISOString());
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Headers:', JSON.stringify(req.headers, null, 2));

  if (['POST','PUT','PATCH'].includes(req.method)) {
    console.log(' Body:', JSON.stringify(req.body, null, 2));
  }

  console.log('========================================');
  next();
});

// ==================== ROOT ====================
app.get('/', (req, res) => {
  res.json({ message: 'Hotel API is running!' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK', time: new Date() });
});

// ==================== PUBLIC ROUTES ====================
app.use('/api', homeRoutes);
app.use('/api/google', googleRoutes);
app.use('/api/tbo', tboRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', notificationRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/user/saved', savedRoutes);
app.use('/api/invoice', invoiceRoutes);
app.use('/invoices', express.static(path.join(__dirname, '../invoices')));

// ==================== USER PROTECTED ====================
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
app.use("/api/admin/guests", guestRoutes);


// ==================== 404 HANDLER ====================
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestedUrl: req.originalUrl,
    method: req.method
    
  });
});

// ==================== GLOBAL ERROR ====================
app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Something went wrong'
  });
});

// ==================== START SERVER ====================
const startServer = async () => {
  await testConnection();
  await createUsersTable();

  const PORT = config.port || 3000;

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();

module.exports = app;
