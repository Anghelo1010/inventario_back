const Hardware = require('../models/Hardware');

const hardwareController = {
  /**
   * Gets all hardware. Applies filters from the query string.
   */
  async getAll(req, res) {
    console.log(`[INFO] GET /api/hardware - Retrieving all hardware with filters:`, req.query);
    try {
      const items = await Hardware.findAll(req.query);
      res.status(200).json(items);
    } catch (error) {
      console.error('[ERROR] in getAll hardware:', error);
      res.status(500).json({ message: 'Error retrieving hardware' });
    }
  },
  
  /**
   * Gets distinct values for filters to populate UI dropdowns.
   */
  async getFilterOptions(req, res) {
    console.log(`[INFO] GET /api/hardware/filters - Retrieving filter options.`);
    try {
      const options = await Hardware.getFilterOptions();
      res.status(200).json(options);
    } catch (error) {
      console.error('[ERROR] in getFilterOptions:', error);
      res.status(500).json({ message: 'Error retrieving filter options' });
    }
  },

  async getById(req, res) {
    const { id } = req.params;
    console.log(`[INFO] GET /api/hardware/${id} - Retrieving hardware by ID.`);
    try {
      const item = await Hardware.findById(id);
      if (item) {
        res.status(200).json(item);
      } else {
        console.warn(`[WARN] No hardware found for ID: ${id}`);
        res.status(404).json({ message: 'Hardware not found' });
      }
    } catch (error) {
      console.error(`[ERROR] in getById for hardware ID ${id}:`, error);
      res.status(500).json({ message: 'Error retrieving hardware' });
    }
  },

  async create(req, res) {
    console.log(`[INFO] POST /api/hardware - Creating new hardware with data:`, req.body);
    try {
      const newItem = await Hardware.create(req.body);
      console.log(`[SUCCESS] Hardware created successfully with ID: ${newItem.id_hardware}`);
      res.status(201).json(newItem);
    } catch (error) {
      console.error('[ERROR] in create hardware:', error);
      res.status(500).json({ message: 'Error creating hardware' });
    }
  },

  async update(req, res) {
    const { id } = req.params;
    console.log(`[INFO] PUT /api/hardware/${id} - Updating hardware with data:`, req.body);
    try {
      const updatedItem = await Hardware.update(id, req.body);
      if (updatedItem) {
        console.log(`[SUCCESS] Hardware with ID ${id} updated successfully.`);
        res.status(200).json(updatedItem);
      } else {
        console.warn(`[WARN] Update failed. No hardware found for ID: ${id}`);
        res.status(404).json({ message: 'Hardware not found' });
      }
    } catch (error) {
      console.error(`[ERROR] in update for hardware ID ${id}:`, error);
      res.status(500).json({ message: 'Error updating hardware' });
    }
  },

  async delete(req, res) {
    // A final check for the specific "Employee cannot delete" rule.
    if (req.session.user.scope_name === 'Employee') {
        return res.status(403).json({ message: 'Forbidden: Employees do not have permission to delete items.' });
    }

    const { id } = req.params;
    console.log(`[INFO] DELETE /api/hardware/${id} - Deleting hardware.`);
    try {
      const success = await Hardware.delete(id);
      if (success) {
        console.log(`[SUCCESS] Hardware with ID ${id} deleted successfully.`);
        res.status(204).send(); // No Content
      } else {
        console.warn(`[WARN] Delete failed. No hardware found for ID: ${id}`);
        res.status(44).json({ message: 'Hardware not found' });
      }
    } catch (error) {
      console.error(`[ERROR] in delete for hardware ID ${id}:`, error);
      res.status(500).json({ message: 'Error deleting hardware' });
    }
  },
};

module.exports = hardwareController;