const express = require('express');
const authController = require('../controllers/authController');
const authenticate = require('../middleware/authMiddleware');

const router = express.Router();

// ==================== PUBLIC ROUTES ====================

// ------------------------------------
// Email Registration
// ------------------------------------

// Register with email
// POST /api/auth/register/email
router.post('/register/email', authController.registerWithEmail);

// ------------------------------------
// Phone Registration
// ------------------------------------

// Register with phone
// POST /api/auth/register/phone
router.post('/register/phone', authController.registerWithPhone);

// ------------------------------------
// Login
// ------------------------------------

// Login with email
// POST /api/auth/login/email
router.post('/login/email', authController.loginWithEmail);

// ------------------------------------
// OTP (Phone auth / Firebase)
// ------------------------------------

// Send OTP to phone
// POST /api/auth/send-otp
router.post('/send-otp', authController.sendOtp);

// Verify OTP / Phone login
// POST /api/auth/verify-otp
router.post('/verify-otp', authController.verifyOtp);

// Verify phone OTP only
// POST /api/auth/verify-phone-otp
router.post('/verify-phone-otp', authController.verifyPhoneOtp);

// ------------------------------------
// Forgot Password Flow
// ------------------------------------

// Verify forgot password OTP
// POST /api/auth/verify-forgot-otp
router.post('/verify-forgot-otp', authController.verifyForgotOtp);

// Set new password
// POST /api/auth/set-new-password
router.post('/set-new-password', authController.setNewPassword);

// ------------------------------------
// Email OTP
// ------------------------------------

// Send email OTP
// POST /api/auth/send-email-otp
router.post('/send-email-otp', authController.sendEmailOtp);

// Verify email OTP
// POST /api/auth/verify-email-otp
router.post('/verify-email-otp', authController.verifyEmailOtp);

// ------------------------------------
// Google Sign-in
// ------------------------------------

// IMPORTANT — correct function name!
// POST /api/auth/google-signin
router.post('/google-signin', authController.googleSignIn);

// ==================== PROTECTED ROUTES ====================

// Resend verification email
// POST /api/auth/resend-verification
router.post('/resend-verification', authenticate, authController.resendVerification);

// Logout
// POST /api/auth/logout
router.post('/logout', authenticate, authController.logout);

// Get current user
// GET /api/auth/me
router.get('/me', authenticate, authController.getCurrentUser);

module.exports = router;
