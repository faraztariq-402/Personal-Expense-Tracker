const express = require('express');
const { getReports } = require('../controllers/reportController');
const authenticate = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.get('/', getReports);

module.exports = router;
