const { AppError } = require('../utils/apiResponse');

/**
 * Restricts route access to users with one of the allowed roles.
 */
function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('Access denied. Insufficient permissions.', 403));
    }
    return next();
  };
}

module.exports = requireRole;
