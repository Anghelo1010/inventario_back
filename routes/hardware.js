const router = require('express').Router();
const hardwareController = require('../controllers/hardwareController');
const isAuthenticated = require('../middleware/authMiddleware');
const permitDepartment = require('../middleware/departmentAuthMiddleware');

// Protect all hardware routes
router.use(isAuthenticated);
router.use(permitDepartment('Hardware')); // <-- ADDED: Only Hardware dept users or Owners can pass

// Routes are now simpler as the controller handles the final scope checks
router.get('/filters', hardwareController.getFilterOptions);
router.get('/', hardwareController.getAll);
router.get('/:id', hardwareController.getById);
router.post('/', hardwareController.create);
router.put('/:id', hardwareController.update);
router.delete('/:id', hardwareController.delete);

module.exports = router;