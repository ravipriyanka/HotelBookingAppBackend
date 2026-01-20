const express = require('express');
const router = express.Router();
const savedController = require('../controllers/savedController');
const authenticate = require('../middleware/authMiddleware');

// Apply auth to all wishlist routes
router.use(authenticate);

router.get('/favorites', savedController.getSaved);
router.post('/favorites', savedController.addSaved);
router.delete('/favorites', savedController.removeSaved);

router.post('/favorites/toggle', authenticate, savedController.toggleSaved);

module.exports = router;