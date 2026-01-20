const express = require("express");
const router = express.Router();
const { authenticateAdmin } = require("../middleware/adminAuth");
const customerController = require("../controllers/customerController");

// Customers
router.get("/", authenticateAdmin, customerController.getAllCustomers);
router.get("/:id", authenticateAdmin, customerController.getCustomerById);
router.get("/:id/bookings", authenticateAdmin, customerController.getCustomerBookings);
router.put("/:id/status", authenticateAdmin, customerController.updateCustomerStatus);




module.exports = router;
