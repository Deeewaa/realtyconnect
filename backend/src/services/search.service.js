const Property = require('../models/property.model');
const mongoose = require('mongoose');

class SearchService {
  // Advanced property search with multiple filters and geospatial support
  async searchProperties(filters) {
    const {
      // Text search
      query,
      
      // Property details
      type,
      propertyType,
      minPrice,
      maxPrice,
      minBedrooms,
      maxBedrooms,
      minBathrooms,
      maxBathrooms,
      
      // Location filters
      city,
      state,
      zipCode,
      
      // Geospatial search
      latitude,
      longitude,
      radius, // in kilometers
      
      // Amenities and features
      amenities,
      
      // Pagination and sorting
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = filters;

    // Build complex query
    const searchQuery = {};

    // Text search across multiple fields
    if (query) {
      searchQuery.$text = { $search: query };
    }

    // Property type filters
    if (type) searchQuery.type = type;
    if (propertyType) searchQuery.propertyType = propertyType;

    // Price range
    if (minPrice || maxPrice) {
      searchQuery.price = {};
      if (minPrice) searchQuery.price.$gte = parseFloat(minPrice);
      if (maxPrice) searchQuery.price.$lte = parseFloat(maxPrice);
    }

    // Bedrooms and bathrooms range
    if (minBedrooms || maxBedrooms) {
      searchQuery.bedrooms = {};
      if (minBedrooms) searchQuery.bedrooms.$gte = parseInt(minBedrooms);
      if (maxBedrooms) searchQuery.bedrooms.$lte = parseInt(maxBedrooms);
    }

    if (minBathrooms || maxBathrooms) {
      searchQuery.bathrooms = {};
      if (minBathrooms) searchQuery.bathrooms.$gte = parseInt(minBathrooms);
      if (maxBathrooms) searchQuery.bathrooms.$lte = parseInt(maxBathrooms);
    }

    // Location filters
    if (city) searchQuery['location.city'] = { $regex: city, $options: 'i' };
    if (state) searchQuery['location.state'] = { $regex: state, $options: 'i' };
    if (zipCode) searchQuery['location.zipCode'] = zipCode;

    // Amenities filter
    if (amenities && amenities.length > 0) {
      searchQuery.amenities = { $all: amenities };
    }

    // Geospatial search
    if (latitude && longitude && radius) {
      searchQuery.location = {
        $geoWithin: {
          $centerSphere: [
            [parseFloat(longitude), parseFloat(latitude)], 
            radius / 6371 // Convert radius to radians (Earth's radius in km)
          ]
        }
      };
    }

    // Sorting options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Pagination options
    const paginationOptions = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: sortOptions,
      populate: {
        path: 'owner',
        select: 'username email'
      }
    };

    try {
      // Perform paginated search
      const searchResult = await Property.paginate(searchQuery, paginationOptions);

      return {
        properties: searchResult.docs,
        totalProperties: searchResult.totalDocs,
        currentPage: searchResult.page,
        totalPages: searchResult.totalPages,
        hasNextPage: searchResult.hasNextPage,
        hasPrevPage: searchResult.hasPrevPage
      };
    } catch (error) {
      console.error('Property search error:', error);
      throw new Error('Failed to perform property search');
    }
  }

  // Suggest similar properties based on a given property
  async suggestSimilarProperties(propertyId, limit = 5) {
    try {
      const baseProperty = await Property.findById(propertyId);
      
      if (!baseProperty) {
        throw new Error('Property not found');
      }

      const similarityQuery = {
        _id: { $ne: propertyId },
        type: baseProperty.type,
        propertyType: baseProperty.propertyType,
        price: {
          $gte: baseProperty.price * 0.8,
          $lte: baseProperty.price * 1.2
        },
        'location.state': baseProperty.location.state
      };

      return await Property.find(similarityQuery)
        .limit(limit)
        .populate('owner', 'username email');
    } catch (error) {
      console.error('Similar properties search error:', error);
      throw new Error('Failed to find similar properties');
    }
  }

  // Get property statistics for analytics
  async getPropertyStatistics() {
    try {
      const stats = await Property.aggregate([
        {
          $group: {
            _id: null,
            totalProperties: { $sum: 1 },
            totalValue: { $sum: '$price' },
            avgPrice: { $avg: '$price' },
            propertyTypeBreakdown: {
              $group: {
                _id: '$propertyType',
                count: { $sum: 1 }
              }
            },
            typeBreakdown: {
              $group: {
                _id: '$type',
                count: { $sum: 1 }
              }
            }
          }
        }
      ]);

      return stats[0];
    } catch (error) {
      console.error('Property statistics error:', error);
      throw new Error('Failed to generate property statistics');
    }
  }
}

module.exports = new SearchService();
