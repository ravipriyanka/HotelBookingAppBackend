const express = require('express');
const router = express.Router();
const { authenticateAdmin } = require('../middleware/adminAuth');
const supportController = require('../controllers/supportController');

// 🎫 Tickets
router.get('/tickets', authenticateAdmin, supportController.getAllTickets);
router.get('/tickets/:id', authenticateAdmin, supportController.getTicketById);
router.put('/tickets/:id/status', authenticateAdmin, supportController.updateTicketStatus);
router.post('/tickets/:id/message', authenticateAdmin, supportController.addMessage);
router.post('/tickets/:id/note', authenticateAdmin, supportController.addNote);


// ⚙️ Categories
router.get('/categories', authenticateAdmin, supportController.getCategories);
router.post('/categories', authenticateAdmin, supportController.createCategory);
router.put('/categories/:id', authenticateAdmin, supportController.updateCategory);
router.delete('/categories/:id', authenticateAdmin, supportController.deleteCategory);

module.exports = router;
