const User = require('../models/User');
const { ALLOWED_CURRENCIES } = require('../models/User');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { isValidEmail } = require('../utils/validators');

const updateProfile = asyncHandler(async (req, res) => {
  const name = req.body.name !== undefined ? String(req.body.name).trim() : req.user.name;
  const email = req.body.email !== undefined ? String(req.body.email).trim().toLowerCase() : req.user.email;
  const currency = req.body.currency !== undefined ? String(req.body.currency) : req.user.currency;

  if (name.length < 3) {
    throw new AppError('Name must be at least 3 characters', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Please enter a valid email address', 400);
  }
  if (!ALLOWED_CURRENCIES.includes(currency)) {
    throw new AppError('Unsupported currency selection', 400);
  }

  if (email !== req.user.email) {
    const duplicate = await User.findOne({ email, _id: { $ne: req.user._id } });
    if (duplicate) {
      throw new AppError('This email is already used by another account', 409);
    }
  }

  req.user.name = name;
  req.user.email = email;
  req.user.currency = currency;
  await req.user.save();

  return sendSuccess(res, {
    message: 'Profile and currency preferences updated!',
    data: { user: req.user.toJSON() }
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = (req.body.currentPassword || '').trim();
  const newPassword = (req.body.newPassword || '').trim();

  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required', 400);
  }
  if (newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters long', 400);
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password does not match!', 400);
  }

  user.password = newPassword;
  await user.save();

  return sendSuccess(res, {
    message: 'Password changed successfully!'
  });
});

module.exports = {
  updateProfile,
  changePassword
};
