const express = require('express');
const {
  getAdminOverview,
  getAdminTransactions,
  deleteAdminTransaction,
  getAdminUsers,
  createAdminUser,
  updateUserRole,
  deleteAdminUser,
  getAdminCategories
} = require('../controllers/adminController');
const authenticate = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.get('/transactions', getAdminTransactions);
router.delete('/transactions/:id', deleteAdminTransaction);
router.route('/users').get(getAdminUsers).post(createAdminUser);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteAdminUser);
router.get('/categories', getAdminCategories);

module.exports = router;
