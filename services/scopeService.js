const db = require('../db');

let scopeHierarchy = new Map();

/**
 * Loads all scopes from the database and builds an in-memory hierarchy.
 * This should be called once when the application starts.
 */
async function initializeScopes() {
  console.log('Initializing scope hierarchy from database...');
  const { rows } = await db.query('SELECT name, parent_scope FROM scopes');
  
  if (rows.length === 0) {
    throw new Error('No scopes found in the database. Please seed the scopes table.');
  }

  scopeHierarchy.clear();
  rows.forEach(scope => {
    scopeHierarchy.set(scope.name, scope.parent_scope);
  });
  console.log('Scope hierarchy initialized successfully.');
}

/**
 * Checks if a user's scope is sufficient to meet a required scope.
 * It traverses the hierarchy to see if the required scope is in the user's scope chain.
 * @param {string} userScope - The name of the user's scope (e.g., 'Manager').
 * @param {string} requiredScope - The name of the minimum scope required (e.g., 'Employee').
 * @returns {boolean} - True if the user has sufficient permissions.
 */
function hasSufficientScope(userScope, requiredScope) {
  if (userScope === requiredScope) {
    return true;
  }
  
  let currentScope = userScope;
  while (currentScope) {
    const parent = scopeHierarchy.get(currentScope);
    if (parent === requiredScope) {
      return true;
    }
    currentScope = parent;
  }

  // Final check for the highest role (Owner) which can do anything
  if (scopeHierarchy.has('Owner') && userScope === 'Owner') {
    return true;
  }
  
  return false;
}

module.exports = {
  initializeScopes,
  hasSufficientScope,
};