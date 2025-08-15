const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth.middleware');
const {
  getUserProfile,
  updateUserProfile,
  getUserProperties
} = require('../controllers/profile.controller');

// Profile routes
router.use(authMiddleware);

router.get('/', getUserProfile);
router.put('/', updateUserProfile);
router.get('/properties', getUserProperties);

module.exports = router;
