const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authenticate = require("../middleware/authMiddleware");

// PUBLIC
router.post("/register/email", authController.registerWithEmail);
router.post("/register/phone", authController.registerWithPhone);
router.post("/login/email", authController.loginWithEmail);
router.post("/login/phone", authController.loginWithPhone);

router.post("/forgot-password", authController.forgotPassword);
router.post("/verify-forgot-otp", authController.verifyForgotOtp);
// router.post("/set-new-password", authController.setNewPassword);
router.post("/create-new-password", authController.createNewPassword);

router.post("/send-otp", authController.sendOtp);
router.post("/verify-otp", authController.verifyOtp);
router.post("/verify-phone-otp", authController.verifyPhoneOtp);

router.post("/send-email-otp", authController.sendEmailOtp);
router.post("/verify-email-otp", authController.verifyEmailOtp);

router.post("/google-signin", authController.googleSignIn);

// PROTECTED
router.post("/resend-verification", authenticate, authController.resendVerification);
router.post("/logout", authenticate, authController.logout);
router.post("/change-password", authenticate, authController.changePassword);
router.get("/me", authenticate, authController.getCurrentUser);


 


module.exports = router;

