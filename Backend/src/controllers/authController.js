const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { isValidEmail } = require('../utils/validators');
const { seedUserDefaultCategories } = require('../utils/defaultCategories');

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
  );
}

const register = asyncHandler(async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = (req.body.password || '').trim();

  if (name.length < 3) {
    throw new AppError('Full name must be at least 3 characters long', 400);
  }
  if (!isValidEmail(email)) {
    throw new AppError('Please enter a valid email address', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  // Public registration always assigns standard 'user' role.
  const user = await User.create({
    name,
    email,
    password,
    role: 'user'
  });

  await seedUserDefaultCategories(user._id);
  const token = signToken(user);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Account created successfully',
    data: { token, user: user.toJSON() }
  });
});

const login = asyncHandler(async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = (req.body.password || '').trim();

  if (!isValidEmail(email) || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);

  return sendSuccess(res, {
    message: `Welcome back, ${user.name}!`,
    data: { token, user: user.toJSON() }
  });
});

const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Authenticated user retrieved',
    data: { user: req.user.toJSON() }
  });
});

module.exports = {
  register,
  login,
  getMe
};
