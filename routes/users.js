const router = require('express').Router();
const usersController = require('../controllers/usersController');
const isAuthenticated = require('../middleware/authMiddleware');

router.use(isAuthenticated);

// The permit() middleware is removed; logic is now in the controller.
router.get('/', usersController.getAllUsers);
router.post('/', usersController.createUser);
router.put('/:id', usersController.updateUser);
router.delete('/:id', usersController.deleteUser);

module.exports = router;