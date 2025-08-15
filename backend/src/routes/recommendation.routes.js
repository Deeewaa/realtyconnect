const express = require('express');
const router = express.Router();
const recommendationController = require('../controllers/recommendation.controller');
const { 
  authMiddleware 
} = require('../middleware/auth.middleware');
const { 
  validatePropertyInteraction 
} = require('../middleware/validation.middleware');

// Get personalized property recommendations (authenticated users)
router.get('/personalized', 
  authMiddleware, 
  (req, res) => recommendationController.getPersonalizedRecommendations(req, res)
);

// Get similar properties for a specific property (public)
router.get('/properties/:propertyId/similar', 
  (req, res) => recommendationController.getSimilarProperties(req, res)
);

// Track property interaction (authenticated users)
router.post('/properties/:propertyId/interact', 
  authMiddleware,
  validatePropertyInteraction,
  (req, res) => recommendationController.trackPropertyInteraction(req, res)
);

// Get trending properties (public)
router.get('/trending', 
  (req, res) => recommendationController.getTrendingProperties(req, res)
);

module.exports = router;
