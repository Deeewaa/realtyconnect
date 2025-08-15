const express = require('express');
const router = express.Router();
const searchController = require('../controllers/search.controller');
const { 
  authMiddleware, 
  checkRole 
} = require('../middleware/auth.middleware');

// Advanced property search (public)
router.get('/properties', 
  (req, res) => searchController.searchProperties(req, res)
);

// Get similar properties for a specific property (public)
router.get('/properties/:propertyId/similar', 
  (req, res) => searchController.getSimilarProperties(req, res)
);

// Get property statistics (admin only)
router.get('/statistics', 
  authMiddleware, 
  checkRole(['admin']), 
  (req, res) => searchController.getPropertyStatistics(req, res)
);

module.exports = router;
