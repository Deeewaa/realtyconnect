const RecommendationService = require('../services/recommendation.service');
const NotificationService = require('../services/notification.service');

class RecommendationController {
  constructor() {
    // Bind all methods to the instance
    this.getPersonalizedRecommendations = this.getPersonalizedRecommendations.bind(this);
    this.getSimilarProperties = this.getSimilarProperties.bind(this);
    this.trackPropertyInteraction = this.trackPropertyInteraction.bind(this);
    this.getTrendingProperties = this.getTrendingProperties.bind(this);
  }

  // Get personalized property recommendations
  async getPersonalizedRecommendations(req, res) {
    try {
      const userId = req.user.id;
      const { 
        limit, 
        maxDistance, 
        priceVariance 
      } = req.query;

      const recommendations = await RecommendationService.generatePersonalizedRecommendations(
        userId, 
        { 
          limit: limit ? parseInt(limit) : undefined,
          maxDistance: maxDistance ? parseFloat(maxDistance) : undefined,
          priceVariance: priceVariance ? parseFloat(priceVariance) : undefined
        }
      );

      // Optional: Create a notification about new recommendations
      if (recommendations.length > 0) {
        await NotificationService.createNotification({
          recipient: userId,
          type: 'property_recommendation',
          content: `We found ${recommendations.length} properties that might interest you!`,
          priority: 'low'
        });
      }

      res.json({
        success: true,
        data: recommendations,
        count: recommendations.length
      });
    } catch (error) {
      console.error('Personalized recommendations error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to generate recommendations' 
      });
    }
  }

  // Find similar properties to a specific property
  async getSimilarProperties(req, res) {
    try {
      const { propertyId } = req.params;
      const { 
        limit, 
        priceVariance, 
        distanceRadius 
      } = req.query;

      const similarProperties = await RecommendationService.findSimilarProperties(
        propertyId,
        {
          limit: limit ? parseInt(limit) : undefined,
          priceVariance: priceVariance ? parseFloat(priceVariance) : undefined,
          distanceRadius: distanceRadius ? parseFloat(distanceRadius) : undefined
        }
      );

      res.json({
        success: true,
        data: similarProperties,
        count: similarProperties.length
      });
    } catch (error) {
      console.error('Similar properties error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to find similar properties' 
      });
    }
  }

  // Track user's property interaction
  async trackPropertyInteraction(req, res) {
    try {
      const userId = req.user.id;
      const { propertyId } = req.params;
      const { interactionType } = req.body;

      const result = await RecommendationService.trackPropertyInteraction(
        userId, 
        propertyId, 
        interactionType
      );

      res.json({
        success: true,
        message: 'Property interaction tracked successfully'
      });
    } catch (error) {
      console.error('Property interaction tracking error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to track property interaction' 
      });
    }
  }

  // Get trending properties
  async getTrendingProperties(req, res) {
    try {
      const { 
        limit, 
        minViews, 
        sortBy 
      } = req.query;

      const trendingProperties = await RecommendationService.getTrendingProperties({
        limit: limit ? parseInt(limit) : undefined,
        minViews: minViews ? parseInt(minViews) : undefined,
        sortBy
      });

      res.json({
        success: true,
        data: trendingProperties,
        count: trendingProperties.length
      });
    } catch (error) {
      console.error('Trending properties error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve trending properties' 
      });
    }
  }
}

module.exports = new RecommendationController();
