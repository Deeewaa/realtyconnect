const NotificationService = require('../services/notification.service');

class NotificationController {
  // Get user's notifications
  async getUserNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { page, limit, isRead } = req.query;

      const notifications = await NotificationService.getUserNotifications(
        userId, 
        { page, limit, isRead }
      );

      res.json({
        success: true,
        data: notifications.docs,
        totalPages: notifications.totalPages,
        currentPage: notifications.page,
        totalNotifications: notifications.totalDocs
      });
    } catch (error) {
      console.error('Get notifications error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve notifications' 
      });
    }
  }

  // Mark notifications as read
  async markNotificationsAsRead(req, res) {
    try {
      const userId = req.user.id;
      const { notificationIds } = req.body;

      const result = await NotificationService.markNotificationsAsRead(
        userId, 
        notificationIds
      );

      res.json({
        success: true,
        message: 'Notifications marked as read',
        updatedCount: result.modifiedCount
      });
    } catch (error) {
      console.error('Mark notifications read error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to mark notifications as read' 
      });
    }
  }

  // Create a manual notification (admin or system use)
  async createNotification(req, res) {
    try {
      const notificationData = {
        recipient: req.body.recipient,
        type: req.body.type,
        content: req.body.content,
        sender: req.user.id, // Sender is the logged-in user
        priority: req.body.priority
      };

      const notification = await NotificationService.createNotification(
        notificationData
      );

      res.status(201).json({
        success: true,
        data: notification
      });
    } catch (error) {
      console.error('Create notification error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to create notification' 
      });
    }
  }
}

module.exports = new NotificationController();
