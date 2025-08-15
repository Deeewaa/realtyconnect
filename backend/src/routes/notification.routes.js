const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notification.controller');
const { 
  authMiddleware, 
  checkRole 
} = require('../middleware/auth.middleware');
const { 
  validateNotificationCreation 
} = require('../middleware/validation.middleware');

// Get user's notifications (authenticated users)
router.get('/', 
  authMiddleware, 
  (req, res) => notificationController.getUserNotifications(req, res)
);

// Mark notifications as read (authenticated users)
router.patch('/read', 
  authMiddleware, 
  (req, res) => notificationController.markNotificationsAsRead(req, res)
);

// Create a notification (admin or system users)
router.post('/', 
  authMiddleware, 
  checkRole(['admin', 'support']),
  validateNotificationCreation,
  (req, res) => notificationController.createNotification(req, res)
);

module.exports = router;
