const { AppError, sendError } = require('../utils/apiResponse');

function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors
    });
  }

  if (err.type === 'entity.parse.failed') {
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid JSON payload in request body'
    });
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }));
    return sendError(res, {
      statusCode: 400,
      message: errors[0]?.message || 'Validation failed',
      errors
    });
  }

  if (err.name === 'CastError') {
    return sendError(res, {
      statusCode: 400,
      message: `Invalid ${err.path}: ${err.value}`
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    return sendError(res, {
      statusCode: 409,
      message: `Duplicate ${field} already exists`
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return sendError(res, {
      statusCode: 401,
      message: 'Session expired or invalid token. Please log in again.'
    });
  }

  console.error('Unhandled error:', err);
  return sendError(res, {
    statusCode: 500,
    message: 'Internal server error'
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
