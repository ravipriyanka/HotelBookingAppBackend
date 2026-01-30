//bookingRoutes
const express = require("express");
const router = express.Router();

const bookingController = require("../controllers/bookingController");
const authenticate = require("../middleware/authMiddleware");
const adminAuth = require("../middleware/adminAuth");

// USER
router.get("/my", authenticate, bookingController.getUserBookings);
router.post("/create", authenticate, bookingController.createBooking);
router.patch("/update-status", authenticate, bookingController.updateBookingAfterTBO);


// ADMIN
router.get("/", adminAuth.authenticateAdmin, bookingController.getAllBookings);

//cancel
//router.put("/cancel", authenticate, bookingController.cancelBooking);


module.exports = router;
