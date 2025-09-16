const db = require('../db');

const Department = {
  async findAll() {
    const { rows } = await db.query('SELECT * FROM department ORDER BY name ASC');
    return rows;
  },
};

module.exports = Department;