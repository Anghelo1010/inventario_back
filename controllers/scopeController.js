const Scope = require('../models/Scope');

const scopeController = {
  async getAll(req, res) {
    console.log(`[INFO] GET /api/scopes - Retrieving all scopes.`);
    try {
      const scopes = await Scope.findAll();
      res.status(200).json(scopes);
    } catch (error)      {
      console.error('[ERROR] in getAll scopes:', error);
      res.status(500).json({ message: 'Error retrieving scopes' });
    }
  },
};

module.exports = scopeController;