const express = require('express');
const router = express.Router();
const { authenticateAdmin } = require('../middleware/adminAuth');
const settingsController = require('../controllers/settingsController');

// GET settings
router.get('/', authenticateAdmin, settingsController.getSettings);

// UPDATE settings
router.put('/', authenticateAdmin, settingsController.updateSettings);

module.exports = router;
