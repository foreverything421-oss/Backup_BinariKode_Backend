const ApiError = require('../utils/ApiError');

/**
 * Role-based authorization middleware factory with SaaS hierarchy support.
 * Usage: authorize('college_admin') or authorize('teacher')
 *
 * Rules:
 * - 'admin' and 'college_admin' are treated as aliases.
 * - 'hod' has full access to 'teacher' actions.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    const userRole = req.user.role;

    // Expand allowed roles with hierarchical equivalents
    const expandedAllowed = new Set();
    roles.forEach((r) => {
      expandedAllowed.add(r);
      if (r === 'admin' || r === 'college_admin') {
        expandedAllowed.add('admin');
        expandedAllowed.add('college_admin');
        expandedAllowed.add('super_admin');
      }
      if (r === 'teacher') {
        expandedAllowed.add('hod'); // HOD can perform teacher actions
      }
    });

    if (!expandedAllowed.has(userRole)) {
      return next(
        new ApiError(
          403,
          `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${userRole}`
        )
      );
    }

    next();
  };
};

module.exports = authorize;
