const router = require('express').Router();
const authController = require('../controllers/authController');
const isAuthenticated = require('../middleware/authMiddleware');

router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/session', authController.checkSession); // Useful for frontend to check login status

module.exports = router;