const Hardware = require('../models/Hardware');
const { hasSufficientScope } = require('../services/scopeService');

const hardwareController = {
  async getAll(req, res) {
    console.log(`[INFO] GET /api/hardware by ${req.session.user.username}`);
    const { scope_name } = req.session.user;

    try {
      const items = await Hardware.findAll(req.query);

      // Augment hardware data with per-item action permissions
      const itemsWithPermissions = items.map(item => {
        // UPDATED: 'Employee' and up can edit.
        const canEdit = hasSufficientScope(scope_name, 'Employee');
        // CORRECT: Only 'Manager' and up can delete.
        const canDelete = hasSufficientScope(scope_name, 'Manager');
        
        return {
          ...item,
          canBeEdited: canEdit,
          canBeDeleted: canDelete,
        };
      });

      res.status(200).json(itemsWithPermissions);
    } catch (error) {
      console.error('[ERROR] in getAll hardware:', error);
      res.status(500).json({ message: 'Error retrieving hardware' });
    }
  },
  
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
    const { id } = req.params;
    console.log(`[INFO] DELETE /api/hardware/${id} - Deleting hardware.`);
    try {
      const success = await Hardware.delete(id);
      if (success) {
        console.log(`[SUCCESS] Hardware with ID ${id} deleted successfully.`);
        res.status(204).send(); // No Content
      } else {
        console.warn(`[WARN] Delete failed. No hardware found for ID: ${id}`);
        res.status(404).json({ message: 'Hardware not found' });
      }
    } catch (error) {
      console.error(`[ERROR] in delete for hardware ID ${id}:`, error);
      res.status(500).json({ message: 'Error deleting hardware' });
    }
  },
};

module.exports = hardwareController;