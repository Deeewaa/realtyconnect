const SearchService = require('../services/search.service');

// Search controller to handle advanced property search
const searchProperties = async (req, res) => {
  try {
    // Extract search parameters from request query
    const searchFilters = {
      // Text search
      query: req.query.query,
      
      // Property details
      type: req.query.type,
      propertyType: req.query.propertyType,
      minPrice: req.query.minPrice,
      maxPrice: req.query.maxPrice,
      minBedrooms: req.query.minBedrooms,
      maxBedrooms: req.query.maxBedrooms,
      minBathrooms: req.query.minBathrooms,
      maxBathrooms: req.query.maxBathrooms,
      
      // Location filters
      city: req.query.city,
      state: req.query.state,
      zipCode: req.query.zipCode,
      
      // Geospatial search
      latitude: req.query.latitude,
      longitude: req.query.longitude,
      radius: req.query.radius,
      
      // Amenities
      amenities: req.query.amenities 
        ? req.query.amenities.split(',') 
        : undefined,
      
      // Pagination and sorting
      page: req.query.page,
      limit: req.query.limit,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder
    };

    // Perform search
    const searchResult = await SearchService.searchProperties(searchFilters);

    res.json(searchResult);
  } catch (error) {
    console.error('Property search error:', error);
    res.status(500).json({ 
      message: 'Failed to perform property search', 
      error: error.message 
    });
  }
};

// Get similar properties for a specific property
const getSimilarProperties = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const { limit } = req.query;

    const similarProperties = await SearchService.suggestSimilarProperties(
      propertyId, 
      limit ? parseInt(limit) : undefined
    );

    res.json(similarProperties);
  } catch (error) {
    console.error('Similar properties error:', error);
    res.status(500).json({ 
      message: 'Failed to find similar properties', 
      error: error.message 
    });
  }
};

// Get property search statistics (admin/analytics)
const getPropertyStatistics = async (req, res) => {
  try {
    const stats = await SearchService.getPropertyStatistics();
    res.json(stats);
  } catch (error) {
    console.error('Property statistics error:', error);
    res.status(500).json({ 
      message: 'Failed to generate property statistics', 
      error: error.message 
    });
  }
};

module.exports = {
  searchProperties,
  getSimilarProperties,
  getPropertyStatistics
};
