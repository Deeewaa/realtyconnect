const Property = require('../models/property.model');
const User = require('../models/user.model');
const mongoose = require('mongoose');

class RecommendationService {
  // Generate personalized property recommendations
  async generatePersonalizedRecommendations(userId, options = {}) {
    try {
      // Fetch user's profile and preferences
      const user = await User.findById(userId).lean();
      if (!user) throw new Error('User not found');

      // Default recommendation options
      const { 
        limit = 10, 
        maxDistance = 50, // kilometers
        priceVariance = 0.2 // 20% price variance
      } = options;

      // Aggregation pipeline for recommendations
      const recommendations = await Property.aggregate([
        // Stage 1: Match properties based on user preferences
        {
          $match: {
            $or: [
              // Match property type
              { propertyType: user.preferredPropertyType },
              
              // Match location preferences
              { 'location.city': user.preferredCity },
              { 'location.state': user.preferredState },
              
              // Price range matching
              { 
                price: { 
                  $gte: user.minBudget * (1 - priceVariance),
                  $lte: user.maxBudget * (1 + priceVariance)
                } 
              },
              
              // Bedroom and bathroom preferences
              { 
                bedrooms: { 
                  $gte: user.minBedrooms || 0,
                  $lte: user.maxBedrooms || 10 
                }
              }
            ]
          }
        },
        
        // Stage 2: Geospatial filtering if location preferences exist
        ...(user.preferredLocation ? [{
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: user.preferredLocation
            },
            distanceField: 'distance',
            maxDistance: maxDistance * 1000, // Convert to meters
            spherical: true
          }
        }] : []),
        
        // Stage 3: Add scoring mechanism
        {
          $addFields: {
            score: {
              $sum: [
                // Property type match
                { $cond: [{ $eq: ['$propertyType', user.preferredPropertyType] }, 10, 0] },
                
                // City/State match
                { $cond: [{ $eq: ['$location.city', user.preferredCity] }, 5, 0] },
                { $cond: [{ $eq: ['$location.state', user.preferredState] }, 3, 0] },
                
                // Price range match
                { 
                  $cond: [
                    { 
                      $and: [
                        { $gte: ['$price', user.minBudget * (1 - priceVariance)] },
                        { $lte: ['$price', user.maxBudget * (1 + priceVariance)] }
                      ]
                    }, 
                    7, 
                    0 
                  ] 
                },
                
                // Bedroom match
                { 
                  $cond: [
                    { 
                      $and: [
                        { $gte: ['$bedrooms', user.minBedrooms || 0] },
                        { $lte: ['$bedrooms', user.maxBedrooms || 10] }
                      ]
                    }, 
                    5, 
                    0 
                  ] 
                }
              ]
            }
          }
        },
        
        // Stage 4: Sort by score and relevance
        { 
          $sort: { 
            score: -1, 
            views: -1,  // Popular properties get a boost
            createdAt: -1  // Newer properties preferred
          } 
        },
        
        // Stage 5: Limit and project
        { 
          $limit: limit 
        },
        
        // Stage 6: Lookup additional details
        {
          $lookup: {
            from: 'users',
            localField: 'owner',
            foreignField: '_id',
            as: 'ownerDetails'
          }
        },
        
        // Stage 7: Unwind owner details
        { 
          $unwind: '$ownerDetails' 
        },
        
        // Stage 8: Project final recommendation fields
        {
          $project: {
            _id: 1,
            title: 1,
            description: 1,
            price: 1,
            propertyType: 1,
            location: 1,
            bedrooms: 1,
            bathrooms: 1,
            images: 1,
            score: 1,
            distance: 1,
            ownerName: '$ownerDetails.username',
            ownerContact: '$ownerDetails.email'
          }
        }
      ]);

      return recommendations;
    } catch (error) {
      console.error('Recommendation generation error:', error);
      throw error;
    }
  }

  // Find similar properties to a given property
  async findSimilarProperties(propertyId, options = {}) {
    try {
      // Fetch the base property
      const baseProperty = await Property.findById(propertyId);
      if (!baseProperty) throw new Error('Property not found');

      const { 
        limit = 5, 
        priceVariance = 0.3,  // 30% price variance
        distanceRadius = 20   // kilometers
      } = options;

      const similarProperties = await Property.aggregate([
        // Stage 1: Match similar properties
        {
          $match: {
            _id: { $ne: new mongoose.Types.ObjectId(propertyId) },
            $or: [
              // Similar property type
              { propertyType: baseProperty.propertyType },
              
              // Similar state/city
              { 'location.state': baseProperty.location.state },
              { 'location.city': baseProperty.location.city },
              
              // Price range
              { 
                price: { 
                  $gte: baseProperty.price * (1 - priceVariance),
                  $lte: baseProperty.price * (1 + priceVariance)
                } 
              }
            ]
          }
        },
        
        // Stage 2: Geospatial filtering
        {
          $geoNear: {
            near: {
              type: 'Point',
              coordinates: baseProperty.location.coordinates.coordinates
            },
            distanceField: 'distance',
            maxDistance: distanceRadius * 1000, // Convert to meters
            spherical: true
          }
        },
        
        // Stage 3: Add scoring mechanism
        {
          $addFields: {
            score: {
              $sum: [
                // Property type match
                { $cond: [{ $eq: ['$propertyType', baseProperty.propertyType] }, 10, 0] },
                
                // Location match
                { $cond: [{ $eq: ['$location.city', baseProperty.location.city] }, 5, 0] },
                { $cond: [{ $eq: ['$location.state', baseProperty.location.state] }, 3, 0] },
                
                // Price range match
                { 
                  $cond: [
                    { 
                      $and: [
                        { $gte: ['$price', baseProperty.price * (1 - priceVariance)] },
                        { $lte: ['$price', baseProperty.price * (1 + priceVariance)] }
                      ]
                    }, 
                    7, 
                    0 
                  ] 
                }
              ]
            }
          }
        },
        
        // Stage 4: Sort by score and relevance
        { 
          $sort: { 
            score: -1, 
            views: -1,  // Popular properties get a boost
            distance: 1  // Closer properties first
          } 
        },
        
        // Stage 5: Limit results
        { $limit: limit },
        
        // Stage 6: Project final fields
        {
          $project: {
            _id: 1,
            title: 1,
            description: 1,
            price: 1,
            propertyType: 1,
            location: 1,
            bedrooms: 1,
            bathrooms: 1,
            images: 1,
            distance: 1,
            score: 1
          }
        }
      ]);

      return similarProperties;
    } catch (error) {
      console.error('Similar properties error:', error);
      throw error;
    }
  }

  // Track user's property interactions for better recommendations
  async trackPropertyInteraction(userId, propertyId, interactionType) {
    try {
      // Validate interaction type
      const validInteractions = [
        'view', 
        'save', 
        'inquiry', 
        'favorite', 
        'schedule_tour'
      ];
      
      if (!validInteractions.includes(interactionType)) {
        throw new Error('Invalid interaction type');
      }

      // Update user's interaction history
      await User.findByIdAndUpdate(
        userId,
        {
          $push: {
            propertyInteractions: {
              property: propertyId,
              type: interactionType,
              timestamp: new Date()
            }
          }
        },
        { 
          new: true, 
          upsert: true 
        }
      );

      // Increment property view count if interaction is view
      if (interactionType === 'view') {
        await Property.findByIdAndUpdate(
          propertyId,
          { $inc: { views: 1 } }
        );
      }

      return true;
    } catch (error) {
      console.error('Property interaction tracking error:', error);
      throw error;
    }
  }

  // Generate global trending properties
  async getTrendingProperties(options = {}) {
    const { 
      limit = 10, 
      minViews = 10,
      sortBy = 'views'
    } = options;

    try {
      const trendingProperties = await Property.aggregate([
        // Stage 1: Filter properties with minimum views
        {
          $match: { 
            views: { $gte: minViews } 
          }
        },
        
        // Stage 2: Sort by trending metric
        { 
          $sort: { 
            [sortBy]: -1,
            createdAt: -1 
          } 
        },
        
        // Stage 3: Limit results
        { $limit: limit },
        
        // Stage 4: Project fields
        {
          $project: {
            _id: 1,
            title: 1,
            price: 1,
            propertyType: 1,
            location: 1,
            images: { $slice: ['$images', 1] },
            views: 1,
            createdAt: 1
          }
        }
      ]);

      return trendingProperties;
    } catch (error) {
      console.error('Trending properties error:', error);
      throw error;
    }
  }
}

module.exports = new RecommendationService();
