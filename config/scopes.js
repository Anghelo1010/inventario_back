/**
 * Defines the user scopes and their hierarchical levels.
 * A higher level includes all permissions of the levels below it.
 */
const SCOPES = {
  USER: 1,    // Can read hardware inventory
  MANAGER: 2, // Can read, create, and update hardware
  ADMIN: 3,   // Full CRUD on hardware and can manage users
};

/**
 * Checks if a user's scope level is sufficient for the required scope.
 * @param {string} userScope - The scope assigned to the user (e.g., 'MANAGER').
 * @param {string} requiredScope - The minimum scope required for the action (e.g., 'USER').
 * @returns {boolean} - True if the user has sufficient permissions.
 */
const hasSufficientScope = (userScope, requiredScope) => {
  if (!SCOPES[userScope] || !SCOPES[requiredScope]) {
    return false;
  }
  return SCOPES[userScope] >= SCOPES[requiredScope];
};

module.exports = {
  SCOPES,
  hasSufficientScope,
};