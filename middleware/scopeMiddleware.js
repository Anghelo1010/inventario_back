const { hasSufficientScope } = require('../services/scopeService');

/**
 * Middleware factory to enforce scope-based permissions.
 * @param {string} requiredScope - The minimum scope name required (e.g., 'Manager').
 * @returns {function} Express middleware function.
 */
const permit = (requiredScope) => {
  return (req, res, next) => {
    const userScope = req.session.user?.scope_name;

    if (userScope && hasSufficientScope(userScope, requiredScope)) {
      return next(); // User has sufficient permissions
    }
    
    res.status(403).json({ message: 'Forbidden: Insufficient permissions.' });
  };
};

module.exports = permit;