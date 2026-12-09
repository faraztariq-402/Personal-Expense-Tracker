const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const applyToJSON = require('../utils/schemaTransform');

const ALLOWED_CURRENCIES = ['$', 'Rs. ', '€', '£'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [3, 'Name must be at least 3 characters']
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    currency: {
      type: String,
      enum: ALLOWED_CURRENCIES,
      default: '$'
    },
    dateFormat: {
      type: String,
      default: 'YYYY-MM-DD'
    },
    joined: {
      type: String,
      default: () => new Date().toISOString().split('T')[0]
    }
  },
  {
    timestamps: true
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

applyToJSON(userSchema, { omitFields: ['password'] });

module.exports = mongoose.model('User', userSchema);
module.exports.ALLOWED_CURRENCIES = ALLOWED_CURRENCIES;
