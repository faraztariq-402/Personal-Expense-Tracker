const mongoose = require('mongoose');
const applyToJSON = require('../utils/schemaTransform');

const categorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true
    },
    type: {
      type: String,
      enum: ['expense', 'income'],
      required: [true, 'Category type is required']
    },
    icon: {
      type: String,
      default: '🏷️'
    },
    color: {
      type: String,
      default: '#4f46e5'
    }
  },
  {
    timestamps: true
  }
);

categorySchema.index({ userId: 1, name: 1, type: 1 }, { unique: true });

applyToJSON(categorySchema);

module.exports = mongoose.model('Category', categorySchema);
