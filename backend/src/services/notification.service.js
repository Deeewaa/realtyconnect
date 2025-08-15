const Notification = require('../models/notification.model');
const User = require('../models/user.model');
const emailService = require('./email.service');
const mongoose = require('mongoose');

class NotificationService {
  constructor() {
    this.emailService = emailService;
  }

  // Create a new notification
  async createNotification(data) {
    try {
      // Validate required fields
      if (!data.recipient || !data.type || !data.content) {
        throw new Error('Invalid notification data');
      }

      // Create notification
      const notification = new Notification({
        recipient: data.recipient,
        sender: data.sender,
        type: data.type,
        content: data.content,
        relatedEntity: data.relatedEntity || {},
        priority: data.priority || 'low'
      });

      // Save notification
      await notification.save();

      // Trigger email notification if needed
      await this.sendEmailNotification(notification);

      return notification;
    } catch (error) {
      console.error('Notification creation error:', error);
      throw error;
    }
  }

  // Send email notification based on type
  async sendEmailNotification(notification) {
    try {
      // Populate recipient to get email
      const recipient = await User.findById(notification.recipient)
        .select('email username');

      if (!recipient || !recipient.email) return;

      let emailSubject = '';
      let emailTemplate = '';

      switch (notification.type) {
        case 'property_update':
          emailSubject = 'Property Update - RealtyConnect';
          emailTemplate = this.emailService.generatePropertyUpdateEmail(notification.content);
          break;
        case 'message':
          emailSubject = 'New Message - RealtyConnect';
          emailTemplate = this.emailService.generateMessageEmail(notification.content);
          break;
        case 'property_recommendation':
          emailSubject = 'Property Recommendations - RealtyConnect';
          emailTemplate = this.emailService.generateRecommendationEmail(notification.content);
          break;
        case 'system':
          emailSubject = 'Important System Update - RealtyConnect';
          emailTemplate = this.emailService.generateSystemEmail(notification.content);
          break;
        default:
          emailSubject = 'RealtyConnect Notification';
          emailTemplate = notification.content;
      }

      // Send email
      await this.emailService.sendWithRetry({
        to: recipient.email,
        subject: emailSubject,
        html: emailTemplate
      });
    } catch (error) {
      console.error('Email notification error:', error);
      // Don't throw error to prevent notification creation failure
    }
  }

  // Get user's notifications with pagination
  async getUserNotifications(userId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        isRead
      } = options;

      const query = { recipient: userId };
      if (typeof isRead === 'boolean') {
        query.isRead = isRead;
      }

      const notifications = await Notification.paginate(query, {
        page,
        limit,
        sort: { createdAt: -1 },
        populate: {
          path: 'sender',
          select: 'username'
        }
      });

      return notifications;
    } catch (error) {
      console.error('Get notifications error:', error);
      throw error;
    }
  }

  // Mark notifications as read
  async markNotificationsAsRead(userId, notificationIds = []) {
    try {
      const query = { recipient: userId };
      if (notificationIds.length > 0) {
        query._id = { $in: notificationIds };
      }

      const result = await Notification.updateMany(
        query,
        { $set: { isRead: true } }
      );

      return result;
    } catch (error) {
      console.error('Mark notifications read error:', error);
      throw error;
    }
  }

  // Delete old notifications
  async deleteOldNotifications(days = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const result = await Notification.deleteMany({
        createdAt: { $lt: cutoffDate }
      });

      return result;
    } catch (error) {
      console.error('Delete old notifications error:', error);
      throw error;
    }
  }
}

module.exports = new NotificationService();
