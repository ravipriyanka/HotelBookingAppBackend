// const express = require('express');
// const router = express.Router();

// // temporary test route
// router.get('/', (req, res) => {
//   res.json({ message: 'Dashboard route working' });
// });

// module.exports = router;

const express = require('express');
const router = express.Router();
const { authenticateAdmin } = require('../middleware/adminAuth');
const dashboardController = require('../controllers/dashboardController');

router.get('/', authenticateAdmin, dashboardController.getDashboard);

module.exports = router;



