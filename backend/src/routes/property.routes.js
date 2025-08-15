const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/property.controller');
const { 
  authMiddleware, 
  checkRole 
} = require('../middleware/auth.middleware');
const { 
  uploadPropertyImages,
  handleImageUploadError 
} = require('../middleware/upload.middleware');

// Public routes
router.get('/', propertyController.searchProperties);
router.get('/types', propertyController.getPropertyTypeCategories);
router.get('/verification-statuses', 
  authMiddleware, 
  checkRole(['admin']), 
  propertyController.getVerificationStatuses
);

// Authenticated routes
router.use(authMiddleware);

router.get('/:id', propertyController.getPropertyById);

router.post('/', 
  uploadPropertyImages,
  handleImageUploadError,
  propertyController.createProperty
);

router.put('/:id', 
  uploadPropertyImages,
  handleImageUploadError,
  propertyController.updateProperty
);

router.delete('/:id', propertyController.deleteProperty);

// Save/Unsave property
router.post('/:id/save', propertyController.toggleSaveProperty);

// Admin routes
router.put('/:id/verify', 
  checkRole(['admin']), 
  propertyController.verifyProperty
);

module.exports = router;
