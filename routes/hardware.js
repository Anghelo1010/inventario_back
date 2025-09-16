const router = require('express').Router();
const hardwareController = require('../controllers/hardwareController');
const isAuthenticated = require('../middleware/authMiddleware');
const permitDepartment = require('../middleware/departmentAuthMiddleware');
const permit = require('../middleware/scopeMiddleware');

// Protect all hardware routes
router.use(isAuthenticated);
router.use(permitDepartment('Hardware')); // Rule: Must be Owner or in Hardware dept.

// --- READ routes are available to all users in the Hardware department ---
router.get('/filters', hardwareController.getFilterOptions);
router.get('/', hardwareController.getAll);
router.get('/:id', hardwareController.getById);

// --- UPDATED: CREATE/UPDATE routes are now available to Employees and up ---
router.post('/', permit('Employee'), hardwareController.create);
router.put('/:id', permit('Employee'), hardwareController.update);

// --- DELETE route correctly remains restricted to Managers and up ---
router.delete('/:id', permit('Manager'), hardwareController.delete);

module.exports = router;