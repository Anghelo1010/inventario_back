const db = require('../db');

const Scope = {
  async findAll() {
    const { rows } = await db.query('SELECT id, name FROM scopes ORDER BY id ASC');
    return rows;
  },

  // NEW: Find a single scope by its ID.
  async findById(id) {
    const { rows } = await db.query('SELECT * FROM scopes WHERE id = $1', [id]);
    return rows[0];
  }
};

module.exports = Scope;