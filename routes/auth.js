const router = require('express').Router();
const authController = require('../controllers/authController');
const isAuthenticated = require('../middleware/authMiddleware');

router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/session', authController.checkSession);
// NEW: Route for the session heartbeat
router.get('/ping', isAuthenticated, authController.ping);

module.exports = router;