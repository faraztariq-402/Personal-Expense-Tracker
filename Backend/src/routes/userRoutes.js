const express = require('express');
const { updateProfile, changePassword } = require('../controllers/userController');
const authenticate = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.put('/me', updateProfile);
router.put('/me/password', changePassword);

module.exports = router;
