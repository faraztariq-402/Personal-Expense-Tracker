const Transaction = require('../models/Transaction');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { isValidMonthString } = require('../utils/validators');

const getReports = asyncHandler(async (req, res) => {
  const requestedPeriod = req.query.month ? String(req.query.month).trim() : null;
  if (requestedPeriod && requestedPeriod !== 'all' && !isValidMonthString(requestedPeriod)) {
    throw new AppError('Invalid month format. Expected YYYY-MM or all', 400);
  }

  const allTxns = await Transaction.find({ userId: req.user._id }).select('type category amount date');

  // Collect distinct YYYY-MM periods sorted descending.
  const monthSet = new Set();
  allTxns.forEach((t) => {
    if (t.date && t.date.length >= 7) {
      monthSet.add(t.date.slice(0, 7));
    }
  });
  const availableMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

  const activePeriod = requestedPeriod || availableMonths[0] || 'all';
  const filteredTxns = activePeriod === 'all'
    ? allTxns
    : allTxns.filter((t) => (t.date || '').startsWith(activePeriod));

  let totalIncome = 0;
  let totalExpense = 0;
  const categoryTotals = {};

  filteredTxns.forEach((t) => {
    const amt = Number(t.amount || 0);
    if (t.type === 'income') {
      totalIncome += amt;
    } else if (t.type === 'expense') {
      totalExpense += amt;
      const cat = t.category || 'Other';
      categoryTotals[cat] = (categoryTotals[cat] || 0) + amt;
    }
  });

  const categoryBreakdown = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0
    }));

  return sendSuccess(res, {
    message: 'Report analytics retrieved',
    data: {
      period: activePeriod,
      availableMonths,
      summary: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense
      },
      categoryBreakdown
    }
  });
});

module.exports = {
  getReports
};
