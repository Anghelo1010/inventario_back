const router = require('express').Router();
const scopeController = require('../controllers/scopeController');
const isAuthenticated = require('../middleware/authMiddleware');

// All authenticated users can see the list of scopes
router.get('/', isAuthenticated, scopeController.getAll);

module.exports = router;