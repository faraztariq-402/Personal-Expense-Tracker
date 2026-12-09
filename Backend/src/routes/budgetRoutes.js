const express = require('express');
const { getBudgets, saveBudget, deleteBudget } = require('../controllers/budgetController');
const authenticate = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);
router.route('/').get(getBudgets).post(saveBudget);
router.delete('/:id', deleteBudget);

module.exports = router;
