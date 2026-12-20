const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const {
  isValidObjectId,
  isValidMonthString,
  getCurrentMonthString
} = require('../utils/validators');

const getBudgets = asyncHandler(async (req, res) => {
  const requestedMonth = req.query.month ? String(req.query.month).trim() : null;
  if (requestedMonth && requestedMonth !== 'all' && !isValidMonthString(requestedMonth)) {
    throw new AppError('Invalid month format. Expected YYYY-MM', 400);
  }

  const budgetFilter = { userId: req.user._id };
  if (requestedMonth && requestedMonth !== 'all') {
    budgetFilter.month = requestedMonth;
  }

  const [budgets, expenseTxns] = await Promise.all([
    Budget.find(budgetFilter).sort({ month: -1, category: 1 }),
    Transaction.find({ userId: req.user._id, type: 'expense' }).select('category amount date')
  ]);

  let totalBudget = 0;
  let totalSpent = 0;

  const items = budgets.map((budget) => {
    totalBudget += budget.amount;
    const spent = expenseTxns
      .filter((t) => {
        const sameCategory = t.category === budget.category;
        const sameMonth = !budget.month || (t.date || '').startsWith(budget.month);
        return sameCategory && sameMonth;
      })
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    totalSpent += spent;
    const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;

    return {
      ...budget.toJSON(),
      spent,
      remaining: budget.amount - spent,
      percentage
    };
  });

  const overallPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  return sendSuccess(res, {
    message: 'Budget analysis retrieved',
    data: {
      items,
      totalBudget,
      totalSpent,
      overallPercentage
    }
  });
});

const saveBudget = asyncHandler(async (req, res) => {
  const category = (req.body.category || '').trim();
  const amount = Number(req.body.amount);
  const month = req.body.month ? String(req.body.month).trim() : getCurrentMonthString();

  if (!category) {
    throw new AppError('Please select a category', 400);
  }
  if (!Number.isFinite(amount) || amount < 1) {
    throw new AppError('Please enter a valid budget amount', 400);
  }
  if (!isValidMonthString(month)) {
    throw new AppError('Invalid month format. Expected YYYY-MM', 400);
  }

  const matchedCat = await Category.findOne({
    userId: req.user._id,
    name: category,
    type: 'expense'
  });

  const budget = await Budget.findOneAndUpdate(
    { userId: req.user._id, category, month },
    {
      $set: {
        amount,
        categoryId: matchedCat ? matchedCat._id : null
      }
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: `Budget limit for ${category} saved`,
    data: budget.toJSON()
  });
});

const deleteBudget = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError('Invalid budget ID', 400);
  }

  const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
  if (!budget) {
    throw new AppError('Budget limit not found', 404);
  }

  return sendSuccess(res, {
    message: 'Budget limit removed'
  });
});

module.exports = {
  getBudgets,
  saveBudget,
  deleteBudget
};
