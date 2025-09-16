const router = require('express').Router();
const departmentController = require('../controllers/departmentController');
const isAuthenticated = require('../middleware/authMiddleware');

// All authenticated users can see the list of departments
router.get('/', isAuthenticated, departmentController.getAll);

module.exports = router;