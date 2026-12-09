const Category = require('../models/Category');

/**
 * Default categories matching the frontend INITIAL_CATEGORIES list.
 */
const DEFAULT_CATEGORIES = [
  { name: 'Food', icon: '🍔', color: '#f59e0b', type: 'expense' },
  { name: 'Transport', icon: '🚗', color: '#3b82f6', type: 'expense' },
  { name: 'Bills', icon: '💡', color: '#ef4444', type: 'expense' },
  { name: 'Shopping', icon: '🛍️', color: '#ec4899', type: 'expense' },
  { name: 'Education', icon: '🎓', color: '#8b5cf6', type: 'expense' },
  { name: 'Health', icon: '🏥', color: '#10b981', type: 'expense' },
  { name: 'Salary', icon: '💼', color: '#10b981', type: 'income' },
  { name: 'Freelance', icon: '💻', color: '#06b6d4', type: 'income' },
  { name: 'Allowance', icon: '🎁', color: '#6366f1', type: 'income' }
];

/**
 * Inserts default income/expense categories for a newly registered user.
 */
async function seedUserDefaultCategories(userId) {
  const docs = DEFAULT_CATEGORIES.map((cat) => ({
    ...cat,
    userId
  }));
  return Category.insertMany(docs);
}

module.exports = {
  DEFAULT_CATEGORIES,
  seedUserDefaultCategories
};
