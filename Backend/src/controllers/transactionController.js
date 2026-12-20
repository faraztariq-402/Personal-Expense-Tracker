const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const {
  isValidObjectId,
  isValidDateString,
  isValidMonthString,
  escapeRegex,
  getTodayDateString
} = require('../utils/validators');

async function findOwnedTransaction(id, userId) {
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid transaction ID', 400);
  }
  const txn = await Transaction.findOne({ _id: id, userId });
  if (!txn) {
    throw new AppError('Transaction not found', 404);
  }
  return txn;
}

const getTransactions = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };

  if (req.query.type && ['income', 'expense'].includes(req.query.type)) {
    filter.type = req.query.type;
  }
  if (req.query.category) {
    filter.category = String(req.query.category).trim();
  }
  if (req.query.month && req.query.month !== 'all') {
    if (!isValidMonthString(req.query.month)) {
      throw new AppError('Invalid month format. Expected YYYY-MM', 400);
    }
    filter.date = { $regex: `^${escapeRegex(req.query.month)}` };
  }
  if (req.query.search) {
    const pattern = new RegExp(escapeRegex(String(req.query.search).trim()), 'i');
    filter.$or = [{ description: pattern }, { category: pattern }];
  }

  const limitNum = req.query.limit ? parseInt(req.query.limit, 10) : 0;
  const query = Transaction.find(filter).sort({ date: -1, createdAt: -1 });
  if (limitNum > 0) {
    query.limit(limitNum);
  }

  const [transactions, totalCount] = await Promise.all([
    query,
    Transaction.countDocuments(filter)
  ]);

  return sendSuccess(res, {
    message: 'Transactions retrieved',
    data: {
      transactions: transactions.map((t) => t.toJSON()),
      totalCount
    }
  });
});

const getTransactionSummary = asyncHandler(async (req, res) => {
  const match = { userId: req.user._id };

  if (req.query.month && req.query.month !== 'all') {
    if (!isValidMonthString(req.query.month)) {
      throw new AppError('Invalid month format. Expected YYYY-MM', 400);
    }
    match.date = { $regex: `^${escapeRegex(req.query.month)}` };
  }

  const totals = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' }
      }
    }
  ]);

  let totalIncome = 0;
  let totalExpenses = 0;
  totals.forEach((row) => {
    if (row._id === 'income') totalIncome = row.total;
    if (row._id === 'expense') totalExpenses = row.total;
  });

  const remainingBalance = totalIncome - totalExpenses;
  const expensePercentageOfIncome = totalIncome > 0
    ? Math.round((totalExpenses / totalIncome) * 100)
    : 0;

  return sendSuccess(res, {
    message: 'Financial summary retrieved',
    data: {
      totalIncome,
      totalExpenses,
      remainingBalance,
      expensePercentageOfIncome
    }
  });
});

const createTransaction = asyncHandler(async (req, res) => {
  const type = req.body.type;
  const category = (req.body.category || '').trim();
  const amount = Number(req.body.amount);
  const date = req.body.date ? String(req.body.date).trim() : getTodayDateString();
  const description = (req.body.description || category).trim();

  if (!['income', 'expense'].includes(type)) {
    throw new AppError('Transaction type must be income or expense', 400);
  }
  if (!category) {
    throw new AppError('Please select a category', 400);
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new AppError('Please enter a valid amount greater than 0', 400);
  }
  if (!isValidDateString(date)) {
    throw new AppError('Please select a valid date (YYYY-MM-DD)', 400);
  }

  const matchedCat = await Category.findOne({ userId: req.user._id, name: category, type });

  const txn = await Transaction.create({
    userId: req.user._id,
    categoryId: matchedCat ? matchedCat._id : null,
    type,
    category,
    amount,
    date,
    description
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Transaction added successfully!',
    data: txn.toJSON()
  });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const txn = await findOwnedTransaction(req.params.id, req.user._id);

  if (req.body.type !== undefined) {
    if (!['income', 'expense'].includes(req.body.type)) {
      throw new AppError('Transaction type must be income or expense', 400);
    }
    txn.type = req.body.type;
  }
  if (req.body.category !== undefined) {
    const trimmedCat = String(req.body.category).trim();
    if (!trimmedCat) throw new AppError('Category cannot be empty', 400);
    txn.category = trimmedCat;
  }
  if (req.body.category !== undefined || req.body.type !== undefined) {
    const matchedCat = await Category.findOne({
      userId: req.user._id,
      name: txn.category,
      type: txn.type
    });
    txn.categoryId = matchedCat ? matchedCat._id : null;
  }
  if (req.body.amount !== undefined) {
    const amt = Number(req.body.amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      throw new AppError('Please enter a valid amount greater than 0', 400);
    }
    txn.amount = amt;
  }
  if (req.body.date !== undefined) {
    const dateStr = String(req.body.date).trim();
    if (!isValidDateString(dateStr)) {
      throw new AppError('Please select a valid date (YYYY-MM-DD)', 400);
    }
    txn.date = dateStr;
  }
  if (req.body.description !== undefined) {
    const desc = String(req.body.description).trim();
    txn.description = desc || txn.category;
  }

  await txn.save();

  return sendSuccess(res, {
    message: 'Transaction updated successfully!',
    data: txn.toJSON()
  });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const txn = await findOwnedTransaction(req.params.id, req.user._id);
  await txn.deleteOne();

  return sendSuccess(res, {
    message: 'Transaction deleted successfully'
  });
});

module.exports = {
  getTransactions,
  getTransactionSummary,
  createTransaction,
  updateTransaction,
  deleteTransaction
};
