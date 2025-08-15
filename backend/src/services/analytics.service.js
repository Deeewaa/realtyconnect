const mongoose = require('mongoose');
const Property = require('../models/property.model');
const User = require('../models/user.model');
const Message = require('../models/message.model');

class AnalyticsService {
  // Generate property market insights
  async getPropertyMarketInsights(options = {}) {
    const { 
      city, 
      state, 
      propertyType, 
      timeframe = 'monthly' 
    } = options;

    try {
      // Aggregation pipeline for market insights
      const insights = await Property.aggregate([
        // Stage 1: Filter properties
        {
          $match: {
            ...(city && { 'location.city': city }),
            ...(state && { 'location.state': state }),
            ...(propertyType && { propertyType })
          }
        },

        // Stage 2: Group by time and calculate metrics
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              propertyType: '$propertyType'
            },
            totalProperties: { $sum: 1 },
            avgPrice: { $avg: '$price' },
            minPrice: { $min: '$price' },
            maxPrice: { $max: '$price' },
            totalViews: { $sum: '$views' }
          }
        },

        // Stage 3: Sort and project
        {
          $sort: { 
            '_id.year': -1, 
            '_id.month': -1 
          }
        },

        // Stage 4: Limit results
        { $limit: 12 }  // Last 12 months
      ]);

      return insights;
    } catch (error) {
      console.error('Property market insights error:', error);
      throw error;
    }
  }

  // Generate user engagement analytics
  async getUserEngagementAnalytics(options = {}) {
    const { 
      startDate, 
      endDate, 
      userRole 
    } = options;

    try {
      const engagementAnalytics = await User.aggregate([
        // Stage 1: Filter users
        {
          $match: {
            ...(userRole && { role: userRole }),
            ...(startDate && { createdAt: { $gte: new Date(startDate) } }),
            ...(endDate && { createdAt: { $lte: new Date(endDate) } })
          }
        },

        // Stage 2: Compute engagement metrics
        {
          $addFields: {
            interactionCount: { $size: '$propertyInteractions' },
            savedPropertiesCount: { $size: '$savedProperties' }
          }
        },

        // Stage 3: Group by registration month
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            totalUsers: { $sum: 1 },
            activeUsers: { $sum: { $cond: [{ $gt: ['$interactionCount', 0] }, 1, 0] } },
            avgInteractions: { $avg: '$interactionCount' },
            avgSavedProperties: { $avg: '$savedPropertiesCount' }
          }
        },

        // Stage 4: Sort
        {
          $sort: { 
            '_id.year': -1, 
            '_id.month': -1 
          }
        },

        // Stage 5: Limit results
        { $limit: 12 }
      ]);

      return engagementAnalytics;
    } catch (error) {
      console.error('User engagement analytics error:', error);
      throw error;
    }
  }

  // Generate messaging analytics
  async getMessagingAnalytics(options = {}) {
    const { 
      startDate, 
      endDate, 
      propertyId 
    } = options;

    try {
      const messagingAnalytics = await Message.aggregate([
        // Stage 1: Filter messages
        {
          $match: {
            ...(propertyId && { property: new mongoose.Types.ObjectId(propertyId) }),
            ...(startDate && { createdAt: { $gte: new Date(startDate) } }),
            ...(endDate && { createdAt: { $lte: new Date(endDate) } })
          }
        },

        // Stage 2: Group by time periods
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              day: { $dayOfMonth: '$createdAt' }
            },
            totalMessages: { $sum: 1 },
            uniqueSenders: { $addToSet: '$sender' },
            uniqueReceivers: { $addToSet: '$receiver' }
          }
        },

        // Stage 3: Compute additional metrics
        {
          $addFields: {
            uniqueSendersCount: { $size: '$uniqueSenders' },
            uniqueReceiversCount: { $size: '$uniqueReceivers' }
          }
        },

        // Stage 4: Sort
        {
          $sort: { 
            '_id.year': -1, 
            '_id.month': -1,
            '_id.day': -1
          }
        },

        // Stage 5: Limit results
        { $limit: 30 }  // Last 30 days
      ]);

      return messagingAnalytics;
    } catch (error) {
      console.error('Messaging analytics error:', error);
      throw error;
    }
  }

  // Generate property performance report
  async getPropertyPerformanceReport(propertyId) {
    try {
      const performanceReport = await Property.aggregate([
        // Stage 1: Match specific property
        {
          $match: { 
            _id: new mongoose.Types.ObjectId(propertyId) 
          }
        },

        // Stage 2: Lookup interactions
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: 'propertyInteractions.property',
            as: 'interactions'
          }
        },

        // Stage 3: Compute performance metrics
        {
          $addFields: {
            totalViews: '$views',
            inquiryCount: {
              $size: {
                $filter: {
                  input: '$interactions',
                  as: 'interaction',
                  cond: { 
                    $eq: [
                      '$$interaction.propertyInteractions.type', 
                      'inquiry'
                    ] 
                  }
                }
              }
            },
            saveCount: {
              $size: {
                $filter: {
                  input: '$interactions',
                  as: 'interaction',
                  cond: { 
                    $eq: [
                      '$$interaction.propertyInteractions.type', 
                      'save'
                    ] 
                  }
                }
              }
            },
            tourCount: {
              $size: {
                $filter: {
                  input: '$interactions',
                  as: 'interaction',
                  cond: { 
                    $eq: [
                      '$$interaction.propertyInteractions.type', 
                      'schedule_tour'
                    ] 
                  }
                }
              }
            }
          }
        },

        // Stage 4: Project final report
        {
          $project: {
            title: 1,
            price: 1,
            totalViews: 1,
            inquiryCount: 1,
            saveCount: 1,
            tourCount: 1,
            viewToInquiryRate: {
              $multiply: [
                { $divide: ['$inquiryCount', '$totalViews'] },
                100
              ]
            },
            viewToSaveRate: {
              $multiply: [
                { $divide: ['$saveCount', '$totalViews'] },
                100
              ]
            }
          }
        }
      ]);

      return performanceReport[0] || null;
    } catch (error) {
      console.error('Property performance report error:', error);
      throw error;
    }
  }

  // Generate system-wide dashboard
  async getSystemDashboard() {
    try {
      const dashboard = await Promise.all([
        // Total properties
        Property.countDocuments(),
        
        // Total users
        User.countDocuments(),
        
        // Properties by type
        Property.aggregate([
          {
            $group: {
              _id: '$propertyType',
              count: { $sum: 1 }
            }
          }
        ]),
        
        // Properties by status
        Property.aggregate([
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ]),
        
        // Recent property additions
        Property.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .select('title price propertyType location.city createdAt'),
        
        // User registration trend
        User.aggregate([
          {
            $group: {
              _id: {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' }
              },
              count: { $sum: 1 }
            }
          },
          { $sort: { '_id.year': -1, '_id.month': -1 } },
          { $limit: 6 }
        ])
      ]);

      return {
        totalProperties: dashboard[0],
        totalUsers: dashboard[1],
        propertiesByType: dashboard[2],
        propertiesByStatus: dashboard[3],
        recentProperties: dashboard[4],
        userRegistrationTrend: dashboard[5]
      };
    } catch (error) {
      console.error('System dashboard error:', error);
      throw error;
    }
  }
}

module.exports = new AnalyticsService();
