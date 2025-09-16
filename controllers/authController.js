const User = require('../models/User');
const { getPermissionsForUser } = require('../services/permissionService'); // <-- ADD THIS

const authController = {
  async login(req, res) {
    const { username, password } = req.body;
    console.log(`[INFO] POST /api/auth/login - Login attempt for user: '${username}'.`);
    try {
      const user = await User.findByUsername(username);

      if (!user || !(await User.verifyPassword(user, password))) {
        console.warn(`[WARN] Failed login attempt for username: '${username}'.`);
        return res.status(401).json({ message: 'Invalid username or password' });
      }

      // Store enriched user info in session for authorization
      req.session.user = {
        id: user.id,
        username: user.username,
        scope_name: user.scope_name,
        department_id: user.department_id,
        department_name: user.department_name,
      };

      // NEW: Generate permissions for the logged-in user
      const permissions = getPermissionsForUser(req.session.user);
      
      console.log(`[SUCCESS] User '${user.username}' logged in successfully.`);
      // MODIFIED: Send user and permissions object in the response
      res.status(200).json({ 
        message: 'Login successful', 
        user: req.session.user,
        permissions,
      });
    } catch (error) {
      console.error('[ERROR] in login:', error);
      res.status(500).json({ message: 'Server error' });
    }
  },

  logout(req, res) {
    const username = req.session.user ? req.session.user.username : 'Unknown user';
    console.log(`[INFO] POST /api/auth/logout - Logout request for user: '${username}'.`);

    req.session.destroy((err) => {
      if (err) {
        console.error('[ERROR] Session destruction failed:', err);
        return res.status(500).json({ message: 'Could not log out, please try again.' });
      }
      
      res.clearCookie('connect.sid'); 
      console.log(`[SUCCESS] User '${username}' logged out successfully.`);
      res.status(200).json({ message: 'Logout successful' });
    });
  },

  checkSession(req, res) {
    console.log(`[INFO] GET /api/auth/session - Checking session status.`);
    if (req.session.user) {
      console.log(`[INFO] Active session found for user: '${req.session.user.username}'.`);

      // NEW: Generate permissions for the active session user
      const permissions = getPermissionsForUser(req.session.user);

      // MODIFIED: Send user and permissions object in the response
      res.status(200).json({ 
        loggedIn: true, 
        user: req.session.user,
        permissions,
      });
    } else {
      console.log(`[INFO] No active session found.`);
      res.status(200).json({ loggedIn: false });
    }
  },

  // NEW: Heartbeat endpoint to keep the session alive
  ping(req, res) {
    // This endpoint's only purpose is to be hit by an authenticated user,
    // which triggers the session middleware to "touch" and refresh the session cookie.
    res.status(200).json({ message: 'pong' });
  },
};

module.exports = authController;