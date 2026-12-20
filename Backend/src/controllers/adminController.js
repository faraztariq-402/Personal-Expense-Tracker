const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const Budget = require('../models/Budget');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { isValidEmail, isValidObjectId } = require('../utils/validators');
const { seedUserDefaultCategories } = require('../utils/defaultCategories');

const getAdminOverview = asyncHandler(async (_req, res) => {
  const [totalUsers, totalTransactions, uniqueCats, inflowAgg] = await Promise.all([
    User.countDocuments(),
    Transaction.countDocuments(),
    Category.aggregate([{ $group: { _id: { name: '$name', type: '$type' } } }]),
    Transaction.aggregate([
      { $match: { type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ])
  ]);

  return sendSuccess(res, {
    message: 'Admin overview retrieved',
    data: {
      totalUsers,
      totalTransactions,
      totalCategories: uniqueCats.length,
      grossInflow: inflowAgg[0]?.total || 0
    }
  });
});

const getAdminTransactions = asyncHandler(async (req, res) => {
  const filter = {};
  const userIdFilter = req.query.userId;

  if (userIdFilter && userIdFilter !== 'all') {
    if (!isValidObjectId(userIdFilter)) {
      throw new AppError('Invalid userId filter', 400);
    }
    filter.userId = userIdFilter;
  }

  const txns = await Transaction.find(filter)
    .populate('userId', 'name email')
    .sort({ date: -1, createdAt: -1 });

  const formatted = txns.map((t) => {
    const obj = t.toJSON();
    const populatedUser = t.userId && typeof t.userId === 'object' ? t.userId : null;
    return {
      ...obj,
      userId: populatedUser ? populatedUser._id.toString() : obj.userId,
      userName: populatedUser ? populatedUser.name : 'Student User',
      userEmail: populatedUser ? populatedUser.email : ''
    };
  });

  return sendSuccess(res, {
    message: 'Global transactions retrieved',
    data: formatted
  });
});

const deleteAdminTransaction = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError('Invalid transaction ID', 400);
  }
  const txn = await Transaction.findByIdAndDelete(req.params.id);
  if (!txn) {
    throw new AppError('Transaction not found', 404);
  }

  return sendSuccess(res, {
    message: 'Transaction record deleted by admin'
  });
});

const getAdminUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  return sendSuccess(res, {
    message: 'Users retrieved',
    data: users.map((u) => u.toJSON())
  });
});

const createAdminUser = asyncHandler(async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = (req.body.password || '').trim();
  const role = req.body.role || 'user';

  if (name.length < 3) {
    throw new AppError('Name must be at least 3 characters', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Please enter a valid email address', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }
  if (!['user', 'admin'].includes(role)) {
    throw new AppError('Invalid role specified', 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('A user with this email already exists', 409);
  }

  const user = await User.create({ name, email, password, role });
  await seedUserDefaultCategories(user._id);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'User created successfully!',
    data: user.toJSON()
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError('Invalid user ID', 400);
  }
  if (req.params.id === req.user._id.toString()) {
    throw new AppError('You cannot change your own role', 400);
  }

  const role = req.body.role;
  if (!['user', 'admin'].includes(role)) {
    throw new AppError('Role must be user or admin', 400);
  }

  const targetUser = await User.findById(req.params.id);
  if (!targetUser) {
    throw new AppError('User not found', 404);
  }
  if (targetUser.role === 'admin' && role !== 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount <= 1) {
      throw new AppError('Cannot demote the last remaining administrator', 400);
    }
  }

  targetUser.role = role;
  await targetUser.save();

  return sendSuccess(res, {
    message: `Updated ${targetUser.name}'s role to ${targetUser.role}`,
    data: targetUser.toJSON()
  });
});

const deleteAdminUser = asyncHandler(async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    throw new AppError('Invalid user ID', 400);
  }
  if (req.params.id === req.user._id.toString()) {
    throw new AppError('You cannot delete your own active session account', 400);
  }

  const existingUser = await User.findById(req.params.id);
  if (!existingUser) {
    throw new AppError('User not found', 404);
  }
  if (existingUser.role === 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount <= 1) {
      throw new AppError('Cannot delete the last remaining administrator', 400);
    }
  }

  const user = await User.findByIdAndDelete(req.params.id);

  // Cascade delete all records owned by the deleted user.
  await Promise.all([
    Transaction.deleteMany({ userId: user._id }),
    Budget.deleteMany({ userId: user._id }),
    Category.deleteMany({ userId: user._id })
  ]);

  return sendSuccess(res, {
    message: 'User and associated records removed from system'
  });
});

const getAdminCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.aggregate([
    { $sort: { createdAt: 1 } },
    {
      $group: {
        _id: { name: '$name', type: '$type' },
        icon: { $first: '$icon' },
        color: { $first: '$color' },
        usersCount: { $sum: 1 }
      }
    },
    { $sort: { '_id.type': 1, '_id.name': 1 } }
  ]);

  const formatted = categories.map((c) => ({
    name: c._id.name,
    type: c._id.type,
    icon: c.icon,
    color: c.color,
    usersCount: c.usersCount
  }));

  return sendSuccess(res, {
    message: 'System categories retrieved',
    data: formatted
  });
});

module.exports = {
  getAdminOverview,
  getAdminTransactions,
  deleteAdminTransaction,
  getAdminUsers,
  createAdminUser,
  updateUserRole,
  deleteAdminUser,
  getAdminCategories
};
