const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-\d{2}$/;

function isValidEmail(value) {
  return typeof value === 'string' && EMAIL_REGEX.test(value.trim());
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

function isValidMonthString(value) {
  if (typeof value !== 'string' || !MONTH_REGEX.test(value)) return false;
  const monthNum = Number(value.split('-')[1]);
  return monthNum >= 1 && monthNum <= 12;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getTodayDateString() {
  return new Date().toISOString().split('T')[0];
}

function getCurrentMonthString() {
  return new Date().toISOString().slice(0, 7);
}

module.exports = {
  isValidEmail,
  isValidObjectId,
  isValidDateString,
  isValidMonthString,
  escapeRegex,
  getTodayDateString,
  getCurrentMonthString
};
