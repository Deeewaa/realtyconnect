const { Property, PROPERTY_TYPES, VERIFICATION_STATUS } = require('../models/property.model');
const NotificationService = require('./notification.service');
const RecommendationService = require('./recommendation.service');
const cloudinary = require('cloudinary').v2;

class PropertyService {
  // Create a new property listing
  async createProperty(user, propertyData) {
    try {
      // Upload images to Cloudinary
      const uploadedImages = await this.uploadPropertyImages(propertyData.images);

      // Create property
      const property = new Property({
        ...propertyData,
        images: uploadedImages,
        owner: user._id,
        verificationStatus: VERIFICATION_STATUS.PENDING
      });

      await property.save();

      // Track property interaction
      await RecommendationService.trackPropertyInteraction(
        user._id, 
        property._id, 
        'create'
      );

      // Notify admins about new property for verification
      await NotificationService.notifyAdmins({
        type: 'property_verification',
        message: `New property listing requires verification: ${property.title}`,
        propertyId: property._id
      });

      return property;
    } catch (error) {
      throw error;
    }
  }

  // Upload property images to Cloudinary
  async uploadPropertyImages(images) {
    if (!images || !Array.isArray(images)) return [];

    const uploadPromises = images.map(async (image) => {
      try {
        const result = await cloudinary.uploader.upload(image, {
          folder: 'properties',
          resource_type: 'auto'
        });

        return {
          url: result.secure_url,
          caption: '',
          isPrimary: false
        };
      } catch (error) {
        console.error('Image upload error:', error);
        return null;
      }
    });

    const uploadedImages = await Promise.all(uploadPromises);
    return uploadedImages.filter(image => image !== null);
  }

  // Search properties with filters
  async searchProperties(filters = {}, options = {}) {
    try {
      const query = this.buildSearchQuery(filters);
      const searchOptions = this.buildSearchOptions(options);

      return await Property.paginate(query, searchOptions);
    } catch (error) {
      throw error;
    }
  }

  // Build search query from filters
  buildSearchQuery(filters) {
    const query = {};

    if (filters.searchText) {
      query.$text = { $search: filters.searchText };
    }

    if (filters.propertyType) {
      query.propertyType = filters.propertyType;
    }

    if (filters.listingType) {
      query.listingType = filters.listingType;
    }

    if (filters.minPrice || filters.maxPrice) {
      query.price = {};
      if (filters.minPrice) query.price.$gte = Number(filters.minPrice);
      if (filters.maxPrice) query.price.$lte = Number(filters.maxPrice);
    }

    if (filters.location) {
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [filters.location.longitude, filters.location.latitude]
          },
          $maxDistance: filters.radius || 10000 // Default 10km
        }
      };
    }

    if (filters.features) {
      Object.entries(filters.features).forEach(([key, value]) => {
        if (value !== undefined) {
          query[`features.${key}`] = value;
        }
      });
    }

    return query;
  }

  // Build search options
  buildSearchOptions(options) {
    return {
      page: parseInt(options.page, 10) || 1,
      limit: parseInt(options.limit, 10) || 10,
      sort: options.sort || { createdAt: -1 },
      populate: options.populate || 'owner',
      select: options.select || '-__v'
    };
  }

  // Get property by ID
  async getPropertyById(propertyId, userId = null) {
    try {
      const property = await Property.findById(propertyId)
        .populate('owner', 'username email profilePicture');

      if (!property) {
        throw new Error('Property not found');
      }

      if (userId) {
        // Track view for recommendations
        await RecommendationService.trackPropertyInteraction(
          userId,
          propertyId,
          'view'
        );

        // Increment views
        property.views += 1;
        await property.save();
      }

      return property;
    } catch (error) {
      throw error;
    }
  }

  // Update property
  async updateProperty(propertyId, userId, updateData) {
    try {
      const property = await Property.findById(propertyId);

      if (!property) {
        throw new Error('Property not found');
      }

      if (property.owner.toString() !== userId.toString()) {
        throw new Error('Not authorized to update this property');
      }

      // Handle image updates if any
      if (updateData.images) {
        const uploadedImages = await this.uploadPropertyImages(updateData.images);
        updateData.images = [...property.images, ...uploadedImages];
      }

      Object.assign(property, updateData);
      await property.save();

      return property;
    } catch (error) {
      throw error;
    }
  }

  // Delete property
  async deleteProperty(propertyId, userId) {
    try {
      const property = await Property.findById(propertyId);

      if (!property) {
        throw new Error('Property not found');
      }

      if (property.owner.toString() !== userId.toString()) {
        throw new Error('Not authorized to delete this property');
      }

      // Delete images from Cloudinary
      await Promise.all(property.images.map(image => 
        cloudinary.uploader.destroy(image.public_id)
      ));

      await property.deleteOne();

      return { message: 'Property deleted successfully' };
    } catch (error) {
      throw error;
    }
  }

  // Verify property (admin only)
  async verifyProperty(propertyId, status, adminId) {
    try {
      const property = await Property.findById(propertyId);

      if (!property) {
        throw new Error('Property not found');
      }

      property.verificationStatus = status;
      await property.save();

      // Notify property owner
      await NotificationService.notifyUser(property.owner, {
        type: 'property_verification',
        message: `Your property "${property.title}" has been ${status}`,
        propertyId: property._id
      });

      return property;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new PropertyService();
