const { hasSufficientScope } = require('./scopeService');

/**
 * Generates a permissions object for a given user.
 * This object is sent to the frontend to control UI elements.
 * @param {object} user - The user object from the session.
 * @returns {object} A permissions object with boolean flags for each module.
 */
function getPermissionsForUser(user) {
  if (!user) {
    return {};
  }

  const { scope_name, department_name } = user;
  const isOwner = hasSufficientScope(scope_name, 'Owner');

  // --- Hardware Module Permissions ---
  const canAccessHardware = isOwner || department_name === 'Hardware';
  const hardwarePermissions = {
    canAccessModule: canAccessHardware,
    // Rule: Employee and up can Create/Update.
    canCreate: canAccessHardware && hasSufficientScope(scope_name, 'Employee'),
    canUpdate: canAccessHardware && hasSufficientScope(scope_name, 'Employee'),
    // Rule: Only Manager and up can Delete.
    canDelete: canAccessHardware && hasSufficientScope(scope_name, 'Manager'),
  };

  // --- Software Module Permissions (For future) ---
  const canAccessSoftware = isOwner || department_name === 'Software';
  const softwarePermissions = {
    canAccessModule: canAccessSoftware,
    canCreate: canAccessSoftware && hasSufficientScope(scope_name, 'Employee'),
    canUpdate: canAccessSoftware && hasSufficientScope(scope_name, 'Employee'),
    canDelete: canAccessSoftware && hasSufficientScope(scope_name, 'Manager'),
  };

  // --- General User Management Permissions ---
  const canViewUsersPage = hasSufficientScope(scope_name, 'Employee');
  const canCreateUsers = hasSufficientScope(scope_name, 'Manager');

  return {
    hardware: hardwarePermissions,
    software: softwarePermissions, // Ready for future use
    users: {
      canViewPage: canViewUsersPage,
      canCreate: canCreateUsers,
    },
  };
}

module.exports = {
  getPermissionsForUser,
};