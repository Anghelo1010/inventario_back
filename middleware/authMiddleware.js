/**
 * Checks if a user is authenticated by verifying the session.
 */
const isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    return next();
  }
  res.status(401).json({ message: 'Unauthorized: You must be logged in.' });
};

module.exports = isAuthenticated;