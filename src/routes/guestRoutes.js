const express = require("express");
const router = express.Router();
const guestController = require("../controllers/guestController");

// POST guest
router.post("/", guestController.createGuest);

// GET guest by booking id
router.get("/booking/:bookingId", guestController.getGuestsByBooking);

// UPDATE guest
router.put("/:id", guestController.updateGuest);

module.exports = router;
