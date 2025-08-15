const AnalyticsService = require('../services/analytics.service');
const NotificationService = require('../services/notification.service');

class AnalyticsController {
  // Get property market insights
  async getPropertyMarketInsights(req, res) {
    try {
      const { 
        city, 
        state, 
        propertyType, 
        timeframe 
      } = req.query;

      const insights = await AnalyticsService.getPropertyMarketInsights({
        city,
        state,
        propertyType,
        timeframe
      });

      res.json({
        success: true,
        data: insights
      });
    } catch (error) {
      console.error('Property market insights error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve property market insights' 
      });
    }
  }

  // Get user engagement analytics
  async getUserEngagementAnalytics(req, res) {
    try {
      const { 
        startDate, 
        endDate, 
        userRole 
      } = req.query;

      const engagementAnalytics = await AnalyticsService.getUserEngagementAnalytics({
        startDate,
        endDate,
        userRole
      });

      res.json({
        success: true,
        data: engagementAnalytics
      });
    } catch (error) {
      console.error('User engagement analytics error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve user engagement analytics' 
      });
    }
  }

  // Get messaging analytics
  async getMessagingAnalytics(req, res) {
    try {
      const { 
        startDate, 
        endDate, 
        propertyId 
      } = req.query;

      const messagingAnalytics = await AnalyticsService.getMessagingAnalytics({
        startDate,
        endDate,
        propertyId
      });

      res.json({
        success: true,
        data: messagingAnalytics
      });
    } catch (error) {
      console.error('Messaging analytics error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve messaging analytics' 
      });
    }
  }

  // Get property performance report
  async getPropertyPerformanceReport(req, res) {
    try {
      const { propertyId } = req.params;

      const performanceReport = await AnalyticsService.getPropertyPerformanceReport(
        propertyId
      );

      // Optional: Create a notification for property owner
      if (performanceReport) {
        await NotificationService.createNotification({
          recipient: performanceReport.owner,
          type: 'property_update',
          content: `Performance report for ${performanceReport.title} is ready`,
          priority: 'low'
        });
      }

      res.json({
        success: true,
        data: performanceReport
      });
    } catch (error) {
      console.error('Property performance report error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve property performance report' 
      });
    }
  }

  // Get system-wide dashboard
  async getSystemDashboard(req, res) {
    try {
      const dashboard = await AnalyticsService.getSystemDashboard();

      // Optional: Create a notification for admin users
      await NotificationService.createNotification({
        recipient: req.user.id,
        type: 'system_alert',
        content: 'System dashboard updated',
        priority: 'low'
      });

      res.json({
        success: true,
        data: dashboard
      });
    } catch (error) {
      console.error('System dashboard error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve system dashboard' 
      });
    }
  }

  // Export analytics data
  async exportAnalyticsData(req, res) {
    try {
      const { 
        type, 
        startDate, 
        endDate 
      } = req.query;

      let exportData;
      switch (type) {
        case 'market_insights':
          exportData = await AnalyticsService.getPropertyMarketInsights({
            startDate,
            endDate
          });
          break;
        case 'user_engagement':
          exportData = await AnalyticsService.getUserEngagementAnalytics({
            startDate,
            endDate
          });
          break;
        case 'messaging':
          exportData = await AnalyticsService.getMessagingAnalytics({
            startDate,
            endDate
          });
          break;
        default:
          return res.status(400).json({ 
            success: false, 
            message: 'Invalid export type' 
          });
      }

      // Convert to CSV or JSON based on request
      const exportFormat = req.query.format || 'json';
      
      if (exportFormat === 'csv') {
        // Convert to CSV (simplified example)
        const csv = this.convertToCSV(exportData);
        res.header('Content-Type', 'text/csv');
        res.attachment(`${type}_export.csv`);
        return res.send(csv);
      }

      // Default to JSON
      res.json({
        success: true,
        data: exportData
      });
    } catch (error) {
      console.error('Analytics export error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to export analytics data' 
      });
    }
  }

  // Utility method to convert data to CSV
  convertToCSV(data) {
    if (!data || data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => 
        headers
          .map(header => 
            JSON.stringify(row[header] || '')
              .replace(/"/g, '\\"')
          )
          .join(',')
      )
    ];

    return csvRows.join('\n');
  }
}

module.exports = new AnalyticsController();
