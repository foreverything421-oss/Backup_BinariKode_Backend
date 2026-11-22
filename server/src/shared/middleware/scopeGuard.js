const ApiError = require('../utils/ApiError');
const Department = require('../../models/Department');

/**
 * Department Scope Guard Middleware
 *
 * Enforces hierarchical scoping:
 * - 'college_admin' / 'admin': Has college-wide scope across all departments.
 * - 'hod': Can only access and manage their own assigned department.
 * - 'teacher': Can only access their assigned home department or teachingDepartmentIds.
 * - 'student': Cannot perform administrative or departmental management actions.
 *
 * @param {Object} options
 * @param {boolean} options.allowCollegeAdmin - If true, college admins pass automatically (default: true)
 * @param {boolean} options.injectIfMissing - If true and no departmentId is provided, injects HOD's departmentId (default: true)
 */
function scopeGuard(options = {}) {
  const { allowCollegeAdmin = true, injectIfMissing = true } = options;

  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    const { role, departmentId: userDeptId, teachingDepartmentIds = [] } = req.user;

    // College Admins have global college authority
    if (allowCollegeAdmin && (role === 'college_admin' || role === 'admin')) {
      return next();
    }

    // Extract target departmentId from request params, body, or query
    let targetDeptId =
      req.params?.departmentId ||
      req.params?.id || // when route is /departments/:id
      req.body?.departmentId ||
      req.query?.departmentId;

    // For HODs: if no target department is specified and injectIfMissing is true, default to their department
    if (role === 'hod') {
      if (!userDeptId) {
        return next(
          new ApiError(
            403,
            'HOD account has no assigned department. Please contact your College Administrator.'
          )
        );
      }

      if (!targetDeptId) {
        if (injectIfMissing) {
          req.departmentId = userDeptId;
          if (req.body && typeof req.body === 'object') {
            req.body.departmentId = userDeptId;
          }
          return next();
        }
      } else {
        const targetStr = targetDeptId.toString();
        const userDeptStr = userDeptId.toString();

        if (targetStr !== userDeptStr) {
          return next(
            new ApiError(
              403,
              `Access denied: As HOD, you can only manage your own department (${userDeptStr}). Attempted to access department (${targetStr}).`
            )
          );
        }
      }

      req.departmentId = userDeptId;
      return next();
    }

    // For Teachers: check home department or teaching departments
    if (role === 'teacher') {
      if (!targetDeptId) {
        if (userDeptId) {
          req.departmentId = userDeptId;
          return next();
        }
        return next(new ApiError(400, 'Department context required.'));
      }

      const targetStr = targetDeptId.toString();
      const isHome = userDeptId && userDeptId.toString() === targetStr;
      const isTeaching = teachingDepartmentIds.some((d) => d.toString() === targetStr);

      if (!isHome && !isTeaching) {
        return next(
          new ApiError(
            403,
            `Access denied: You are not assigned to teach or manage department ${targetStr}.`
          )
        );
      }

      req.departmentId = targetDeptId;
      return next();
    }

    // Other roles (e.g. students) are forbidden from department management
    return next(new ApiError(403, 'Access denied: Insufficient departmental privileges.'));
  };
}

module.exports = scopeGuard;
