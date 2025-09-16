const User = require('../models/User');
const Scope = require('../models/Scope');
const { hasSufficientScope } = require('../services/scopeService');

const usersController = {
  async getAllUsers(req, res) {
    const loggedInUser = req.session.user;
    console.log(`[INFO] GET /api/users by ${loggedInUser.username} (${loggedInUser.scope_name})`);

    try {
      // Owners see all users; others see only their department
      const departmentIdFilter = loggedInUser.scope_name === 'Owner' ? null : loggedInUser.department_id;
      const users = await User.findAll(departmentIdFilter);
      res.status(200).json(users);
    } catch (error) {
      console.error('[ERROR] in getAllUsers:', error);
      res.status(500).json({ message: 'Error retrieving users' });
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
        // NEW: Check if the manager has a higher scope than the user they are creating
        const targetScope = await Scope.findById(scopeId);
        if (!hasSufficientScope(loggedInUser.scope_name, targetScope.name)) {
          return res.status(403).json({ message: 'Forbidden: You cannot create a user with a scope equal to or higher than your own.' });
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
  
  async updateUser(req, res) {
    const loggedInUser = req.session.user;
    const targetUserId = parseInt(req.params.id, 10);
    const updates = req.body;
    
    try {
      const targetUser = await User.findById(targetUserId);
      if (!targetUser) return res.status(404).json({ message: 'User not found' });

      // NEW: Universal rule to prevent any user from changing their own scope or department.
      if (loggedInUser.id === targetUserId) {
        delete updates.scopeId;
        delete updates.departmentId;
      }

      // Employee can only update their own record
      if (loggedInUser.scope_name === 'Employee' && loggedInUser.id !== targetUserId) {
        return res.status(403).json({ message: 'Forbidden: You can only update your own profile.' });
      }

      if (loggedInUser.scope_name === 'Manager') {
        if (loggedInUser.department_id !== targetUser.department_id) {
           return res.status(403).json({ message: 'Forbidden: You can only update users in your department.' });
        }
        
        // FIX: Allow managers to edit users with a scope equal to or less than their own.
        if (!hasSufficientScope(loggedInUser.scope_name, targetUser.scope_name)) {
            return res.status(403).json({ message: "Forbidden: You cannot edit a user with a scope higher than your own." });
        }
        
        // As before, prevent promotion to a scope higher than their own.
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
            // NEW: Prevent a manager from deleting another manager.
            if (hasSufficientScope(targetUser.scope_name, loggedInUser.scope_name)) {
                return res.status(403).json({ message: 'Forbidden: You cannot delete a user with a scope equal to or higher than your own.' });
            }
        }

        await User.delete(targetUserId);
        res.status(204).send();
    } catch (error) {
      console.error(`[ERROR] in deleteUser for ID ${id}:`, error);
      res.status(500).json({ message: 'Error deleting user' });
    }
  },
};

module.exports = usersController;