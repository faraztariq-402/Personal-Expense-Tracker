const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const { AppError, sendSuccess, asyncHandler } = require('../utils/apiResponse');
const { isValidObjectId } = require('../utils/validators');

async function findOwnedCategory(id, userId) {
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid category ID', 400);
  }
  const category = await Category.findOne({ _id: id, userId });
  if (!category) {
    throw new AppError('Category not found', 404);
  }
  return category;
}

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

function sanitizeIcon(value) {
  const icon = String(value || '🏷️').trim();
  if (!icon || icon.length > 16 || /[<>]/.test(icon)) {
    throw new AppError('Invalid category icon', 400);
  }
  return icon;
}

function sanitizeColor(value) {
  const color = String(value || '#4f46e5').trim();
  if (!HEX_COLOR_REGEX.test(color)) {
    throw new AppError('Category color must be a valid hex code (e.g. #4f46e5)', 400);
  }
  return color;
}

const getCategories = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.type && ['expense', 'income'].includes(req.query.type)) {
    filter.type = req.query.type;
  }

  const [categories, usageStats] = await Promise.all([
    Category.find(filter).sort({ createdAt: 1 }),
    Transaction.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: { name: { $toLower: '$category' }, type: '$type' },
          count: { $sum: 1 }
        }
      }
    ])
  ]);

  const usageMap = new Map(
    usageStats.map((item) => [`${item._id.type}:${item._id.name}`, item.count])
  );
  const result = categories.map((cat) => ({
    ...cat.toJSON(),
    usageCount: usageMap.get(`${cat.type}:${cat.name.toLowerCase()}`) || 0
  }));

  return sendSuccess(res, {
    message: 'Categories retrieved',
    data: result
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const name = (req.body.name || '').trim();
  const type = req.body.type;
  const icon = sanitizeIcon(req.body.icon);
  const color = sanitizeColor(req.body.color);

  if (!name) {
    throw new AppError('Please enter category name', 400);
  }
  if (!['expense', 'income'].includes(type)) {
    throw new AppError('Category type must be expense or income', 400);
  }

  const category = await Category.create({
    userId: req.user._id,
    name,
    type,
    icon,
    color
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Category created successfully!',
    data: { ...category.toJSON(), usageCount: 0 }
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await findOwnedCategory(req.params.id, req.user._id);
  const previousName = category.name;
  const previousType = category.type;

  if (req.body.name !== undefined) {
    const trimmed = String(req.body.name).trim();
    if (!trimmed) throw new AppError('Category name cannot be empty', 400);
    category.name = trimmed;
  }
  if (req.body.type !== undefined) {
    if (!['expense', 'income'].includes(req.body.type)) {
      throw new AppError('Category type must be expense or income', 400);
    }
    category.type = req.body.type;
  }
  if (req.body.icon !== undefined) category.icon = sanitizeIcon(req.body.icon);
  if (req.body.color !== undefined) category.color = sanitizeColor(req.body.color);

  await category.save();

  // Keep existing transactions and budgets aligned when a category is renamed.
  if (previousName !== category.name) {
    const updates = [
      Transaction.updateMany(
        { userId: req.user._id, category: previousName, type: previousType },
        { $set: { category: category.name } }
      )
    ];
    if (previousType === 'expense') {
      updates.push(
        Budget.updateMany(
          { userId: req.user._id, category: previousName },
          { $set: { category: category.name } }
        )
      );
    }
    await Promise.all(updates);
  }

  return sendSuccess(res, {
    message: 'Category updated successfully!',
    data: category.toJSON()
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await findOwnedCategory(req.params.id, req.user._id);
  await category.deleteOne();

  return sendSuccess(res, {
    message: `Deleted category ${category.name}`
  });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
