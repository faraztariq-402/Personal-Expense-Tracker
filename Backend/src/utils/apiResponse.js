/**
 * Custom application error carrying an HTTP status code and optional field errors.
 */
class AppError extends Error {
  constructor(message, statusCode = 400, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

/**
 * Sends a standardized success response envelope.
 */
function sendSuccess(res, { statusCode = 200, message = 'OK', data = null } = {}) {
  const payload = { success: true, message };
  if (data !== null) {
    payload.data = data;
  }
  return res.status(statusCode).json(payload);
}

/**
 * Sends a standardized error response envelope.
 */
function sendError(res, { statusCode = 500, message = 'Internal server error', errors = null } = {}) {
  const payload = { success: false, message };
  if (errors) {
    payload.errors = errors;
  }
  return res.status(statusCode).json(payload);
}

/**
 * Wraps async Express route handlers so rejected promises forward to errorMiddleware.
 */
function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

module.exports = {
  AppError,
  sendSuccess,
  sendError,
  asyncHandler
};
