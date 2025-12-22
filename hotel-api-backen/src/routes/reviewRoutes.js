const express = require('express');
const router = express.Router();
const { authenticateAdmin } = require('../middleware/adminAuth');
const reviewController = require('../controllers/reviewController');

router.get('/', authenticateAdmin, reviewController.getAllReviews);

module.exports = router;
