const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');
const { 
  authMiddleware, 
  checkRole 
} = require('../middleware/auth.middleware');

// Property market insights (admin and agents)
router.get('/market-insights', 
  authMiddleware, 
  checkRole(['admin', 'agent']),
  (req, res) => analyticsController.getPropertyMarketInsights(req, res)
);

// User engagement analytics (admin only)
router.get('/user-engagement', 
  authMiddleware, 
  checkRole(['admin']),
  (req, res) => analyticsController.getUserEngagementAnalytics(req, res)
);

// Messaging analytics (admin and agents)
router.get('/messaging', 
  authMiddleware, 
  checkRole(['admin', 'agent']),
  (req, res) => analyticsController.getMessagingAnalytics(req, res)
);

// Property performance report (property owner and admin)
router.get('/properties/:propertyId/performance', 
  authMiddleware, 
  (req, res) => analyticsController.getPropertyPerformanceReport(req, res)
);

// System-wide dashboard (admin only)
router.get('/dashboard', 
  authMiddleware, 
  checkRole(['admin']),
  (req, res) => analyticsController.getSystemDashboard(req, res)
);

// Export analytics data (admin only)
router.get('/export', 
  authMiddleware, 
  checkRole(['admin']),
  (req, res) => analyticsController.exportAnalyticsData(req, res)
);

module.exports = router;
