const Department = require('../models/Department');

const departmentController = {
  async getAll(req, res) {
    console.log(`[INFO] GET /api/departments - Retrieving all departments.`);
    try {
      const departments = await Department.findAll();
      res.status(200).json(departments);
    } catch (error) {
      console.error('[ERROR] in getAll departments:', error);
      res.status(500).json({ message: 'Error retrieving departments' });
    }
  },
};

module.exports = departmentController;