const User = require('../models/User');
const Scope = require('../models/Scope');
const { hasSufficientScope } = require('../services/scopeService');

const usersController = {
  async getAllUsers(req, res) {
    const loggedInUser = req.session.user;
    console.log(`[INFO] GET /api/users by ${loggedInUser.username} (${loggedInUser.scope_name})`);

    try {
      const departmentIdFilter = loggedInUser.scope_name === 'Owner' ? null : loggedInUser.department_id;
      const users = await User.findAll(departmentIdFilter);

      const usersWithPermissions = users.map(targetUser => {
        let canBeEdited = false;
        let canBeDeleted = false;
        const isSelf = loggedInUser.id === targetUser.id;

        // --- REFINED EDIT PERMISSION LOGIC ---
        if (loggedInUser.scope_name === 'Owner') {
          canBeEdited = true;
        } else if (isSelf) {
          canBeEdited = true; // Any user can edit themselves
        } else if (
          loggedInUser.scope_name === 'Manager' &&
          loggedInUser.department_id === targetUser.department_id &&
          // *** THE FIX IS HERE ***
          // This now correctly checks if the target is an Employee.
          targetUser.scope_name === 'Employee'
        ) {
          canBeEdited = true;
        }
        
        // --- REFINED DELETE PERMISSION LOGIC ---
        if (!isSelf) {
            if (loggedInUser.scope_name === 'Owner') {
                canBeDeleted = true;
            } else if (
                loggedInUser.scope_name === 'Manager' &&
                loggedInUser.department_id === targetUser.department_id &&
                // A Manager can only delete Employees.
                targetUser.scope_name === 'Employee'
            ) {
                canBeDeleted = true;
            }
        }

        return { ...targetUser, canBeEdited, canBeDeleted };
      });

      res.status(200).json(usersWithPermissions);
    } catch (error) {
      console.error('[ERROR] in getAllUsers:', error);
      res.status(500).json({ message: 'Error retrieving users' });
    }
  },
  
  // The updateUser function and others were already correct.
  // They are included here for the complete file.
  async updateUser(req, res) {
    const loggedInUser = req.session.user;
    const targetUserId = parseInt(req.params.id, 10);
    const updates = req.body;
    
    try {
      const targetUser = await User.findById(targetUserId);
      if (!targetUser) return res.status(404).json({ message: 'User not found' });

      if (loggedInUser.id === targetUserId) {
        delete updates.scopeId;
        delete updates.departmentId;
      }

      if (loggedInUser.scope_name === 'Employee' && loggedInUser.id !== targetUserId) {
        return res.status(403).json({ message: 'Forbidden: You can only update your own profile.' });
      }

      if (loggedInUser.scope_name === 'Manager') {
        if (loggedInUser.department_id !== targetUser.department_id) {
            return res.status(403).json({ message: 'Forbidden: You can only update users in your department.' });
        }
        
        if (targetUser.scope_name === 'Manager') {
            return res.status(403).json({ message: "Forbidden: Managers cannot edit other Managers' data." });
        }

        if (targetUser.scope_name === 'Employee') {
            delete updates.password;
        }
        
        if (updates.scopeId) {
            const newScope = await Scope.findById(updates.scopeId);
            if (!hasSufficientScope(loggedInUser.scope_name, newScope.name)) {
                return res.status(403).json({ message: "Forbidden: You cannot assign a scope higher than your own." });
            }
        }
      }

      const updatedUser = await User.update(targetUserId, updates);
      res.status(200).json(updatedUser);

    } catch (error) {
      console.error(`[ERROR] in updateUser for ID ${targetUserId}:`, error);
      if (error.code === '23505') {
        return res.status(409).json({ message: 'Username or email already exists.' });
      }
      res.status(500).json({ message: 'Error updating user' });
    }
  },

  async createUser(req, res) {
    const loggedInUser = req.session.user;
    const { scopeId, departmentId } = req.body;
    console.log(`[INFO] POST /api/users by ${loggedInUser.username} (${loggedInUser.scope_name})`);

    try {
      if (loggedInUser.scope_name === 'Employee') {
        return res.status(403).json({ message: 'Forbidden: Insufficient permissions.' });
      }

      if (loggedInUser.scope_name === 'Manager') {
        if (loggedInUser.department_id !== departmentId) {
          return res.status(403).json({ message: 'Forbidden: Managers can only create users in their own department.' });
        }
        const targetScope = await Scope.findById(scopeId);
        // This logic correctly allows a Manager to create another Manager.
        if (!hasSufficientScope(loggedInUser.scope_name, targetScope.name)) {
          return res.status(403).json({ message: 'Forbidden: You cannot create a user with a scope higher than your own.' });
        }
      }
      
      const createdUser = await User.create(req.body);
      res.status(201).json(createdUser);
    } catch (error) {
      console.error('[ERROR] in createUser:', error);
      if (error.code === '23505') {
        return res.status(409).json({ message: 'Username or email already exists.' });
      }
      res.status(500).json({ message: 'Error creating user' });
    }
  },
  
  async deleteUser(req, res) {
    const loggedInUser = req.session.user;
    const targetUserId = parseInt(req.params.id, 10);

    try {
        const targetUser = await User.findById(targetUserId);
        if (!targetUser) return res.status(404).json({ message: 'User not found' });

        if (loggedInUser.scope_name === 'Employee') {
            return res.status(403).json({ message: 'Forbidden: Insufficient permissions.' });
        }

        if (loggedInUser.scope_name === 'Manager') {
            if (loggedInUser.department_id !== targetUser.department_id) {
                return res.status(403).json({ message: 'Forbidden: You can only delete users in your department.' });
            }
            // A Manager can only delete users with a scope STRICTLY less than their own (i.e., Employees).
            if (hasSufficientScope(targetUser.scope_name, loggedInUser.scope_name)) {
                return res.status(403).json({ message: 'Forbidden: You cannot delete a user with a scope equal to or higher than your own.' });
            }
        }

        await User.delete(targetUserId);
        res.status(204).send();
    } catch (error) {
      // Note: The original code had a ReferenceError here for `id`. Fixed it to `targetUserId`.
      console.error(`[ERROR] in deleteUser for ID ${targetUserId}:`, error);
      res.status(500).json({ message: 'Error deleting user' });
    }
  },
};

module.exports = usersController;