/**
 * Middleware factory to enforce department-based permissions.
 * Owners are always permitted.
 * @param {string} requiredDepartmentName - The name of the department required for access.
 * @returns {function} Express middleware function.
 */
const permitDepartment = (requiredDepartmentName) => {
  return (req, res, next) => {
    const user = req.session.user;

    // Rule: Owners can access any department's resources.
    if (user.scope_name === 'Owner') {
      return next();
    }

    // Rule: Other users must belong to the specified department.
    if (user.department_name === requiredDepartmentName) {
      return next();
    }
    
    // If neither rule is met, deny access.
    res.status(403).json({ message: `Forbidden: Access is restricted to the ${requiredDepartmentName} department.` });
  };
};

module.exports = permitDepartment;