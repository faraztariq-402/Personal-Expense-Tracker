const mongoose = require('mongoose');
const applyToJSON = require('../utils/schemaTransform');

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    amount: {
      type: Number,
      required: [true, 'Budget limit amount is required'],
      min: [1, 'Budget amount must be at least 1']
    },
    month: {
      type: String,
      required: [true, 'Month (YYYY-MM) is required'],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

budgetSchema.index({ userId: 1, category: 1, month: 1 }, { unique: true });

applyToJSON(budgetSchema);

module.exports = mongoose.model('Budget', budgetSchema);
