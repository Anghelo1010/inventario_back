const db = require('../db');

const User = {
  async create({ username, password, full_name, email, scopeId, departmentId }) { // <-- FIX: full_name
    const { rows } = await db.query(
      `INSERT INTO users (username, password, full_name, email, scopes_id, department_id) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING id, username, full_name, email`,
      [username, password, full_name, email, scopeId, departmentId] // <-- FIX: full_name
    );
    return rows[0];
  },

  // Now accepts an optional departmentId to filter the user list
  async findAll(departmentId) {
    let query = `
      SELECT u.id, u.username, u.full_name, u.email, s.name as scope_name, d.id as department_id, d.name as department_name
      FROM users u
      JOIN scopes s ON u.scopes_id = s.id
      JOIN department d ON u.department_id = d.id
    `;
    const queryParams = [];

    if (departmentId) {
      query += ' WHERE u.department_id = $1';
      queryParams.push(departmentId);
    }

    query += ' ORDER BY u.id ASC';
    
    const { rows } = await db.query(query, queryParams);
    return rows;
  },

  // New method to get a single user's details for permission checks
  async findById(id) {
    const { rows } = await db.query(
      `SELECT u.*, s.name as scope_name, d.name as department_name
       FROM users u
       JOIN scopes s ON u.scopes_id = s.id
       JOIN department d ON u.department_id = d.id
       WHERE u.id = $1`,
      [id]
    );
    return rows[0];
  },

  async findByUsername(username) {
    const { rows } = await db.query(
      `SELECT u.id, u.username, u.password, u.full_name, u.scopes_id, s.name as scope_name, u.department_id, d.name as department_name
       FROM users u
       JOIN scopes s ON u.scopes_id = s.id
       JOIN department d ON u.department_id = d.id
       WHERE u.username = $1`,
      [username]
    );
    return rows[0];
  },
  
  async update(id, userData) {
    const { username, full_name, email, scopeId, departmentId, password } = userData;
    
    // Dynamically build the SET part of the query to only update provided fields
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (username) { fields.push(`username = $${paramIndex++}`); values.push(username); }
    if (full_name) { fields.push(`full_name = $${paramIndex++}`); values.push(full_name); }
    if (email) { fields.push(`email = $${paramIndex++}`); values.push(email); }
    if (scopeId) { fields.push(`scopes_id = $${paramIndex++}`); values.push(scopeId); }
    if (departmentId) { fields.push(`department_id = $${paramIndex++}`); values.push(departmentId); }
    
    // IMPORTANT: Only update password if a new one is provided and is not empty
    if (password && password.length > 0) {
        fields.push(`password = $${paramIndex++}`);
        values.push(password);
    }

    if (fields.length === 0) {
        // Nothing to update, return the user as is
        return this.findById(id);
    }
    
    fields.push(`updated_at = current_timestamp`);

    const setClause = fields.join(', ');
    values.push(id); // Add the id for the WHERE clause

    const query = `
      UPDATE users 
      SET ${setClause}
      WHERE id = $${paramIndex}
      RETURNING id, username, full_name, email`;

    const { rows } = await db.query(query, values);
    return rows[0];
  },

  async delete(id) {
    const { rowCount } = await db.query('DELETE FROM users WHERE id = $1', [id]);
    return rowCount > 0;
  },

  async verifyPassword(user, password) {
    return user.password === password;
  },
};

module.exports = User;
