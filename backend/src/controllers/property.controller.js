const { Property, PROPERTY_TYPES, VERIFICATION_STATUS } = require('../models/property.model');
const User = require('../models/user.model');
const { cloudinary } = require('../middleware/upload.middleware');
const PropertyService = require('../services/property.service');
const NotificationService = require('../services/notification.service');
const RecommendationService = require('../services/recommendation.service');

// Create a new property with image upload
const createProperty = async (req, res) => {
  try {
    const propertyData = {
      ...req.body,
      owner: req.user._id,
      verificationStatus: VERIFICATION_STATUS.PENDING
    };

    if (req.files) {
      propertyData.images = req.files.map(file => ({
        url: file.path,
        caption: '',
        isPrimary: false
      }));
    }

    const newProperty = new Property(propertyData);
    await newProperty.save();

    // Track property interaction
    await RecommendationService.trackPropertyInteraction(
      req.user._id,
      newProperty._id,
      'create'
    );

    // Notify admins about new property
    await NotificationService.notifyAdmins({
      type: 'property_verification',
      message: `New property listing requires verification: ${newProperty.title}`,
      propertyId: newProperty._id
    });

    res.status(201).json({
      message: 'Property created successfully',
      property: newProperty
    });
  } catch (error) {
    console.error('Property creation error:', error);
    
    // Clean up uploaded images if property creation fails
    if (req.files) {
      req.files.forEach(file => {
        cloudinary.uploader.destroy(file.filename);
      });
    }

    res.status(500).json({ 
      message: 'Error creating property', 
      error: error.message 
    });
  }
};

// Get all properties with filtering and pagination
const searchProperties = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      searchText,
      propertyType,
      minPrice,
      maxPrice,
      location,
      radius
    } = req.query;

    const query = {};

    if (searchText) {
      query.$text = { $search: searchText };
    }

    if (propertyType) {
      query.propertyType = propertyType;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (location) {
      const [longitude, latitude] = location.split(',').map(Number);
      query.location = {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: Number(radius) || 10000 // Default 10km
        }
      };
    }

    const options = {
      page: Number(page),
      limit: Number(limit),
      sort: { createdAt: -1 },
      populate: 'owner',
      select: '-__v'
    };

    const properties = await Property.paginate(query, options);

    res.json(properties);
  } catch (error) {
    console.error('Property search error:', error);
    res.status(500).json({ 
      message: 'Error searching properties', 
      error: error.message 
    });
  }
};

// Get a single property by ID
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('owner', 'username email profilePicture');

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Track view if user is authenticated
    if (req.user) {
      await RecommendationService.trackPropertyInteraction(
        req.user._id,
        property._id,
        'view'
      );

      // Increment views
      property.views += 1;
      await property.save();
    }

    res.json(property);
  } catch (error) {
    console.error('Property fetch error:', error);
    res.status(500).json({ 
      message: 'Error fetching property', 
      error: error.message 
    });
  }
};

// Update a property
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this property' });
    }

    const updateData = { ...req.body };

    if (req.files && req.files.length > 0) {
      // Add new images
      const newImages = req.files.map(file => ({
        url: file.path,
        caption: '',
        isPrimary: false
      }));
      updateData.images = [...property.images, ...newImages];
    }

    // Reset verification status for significant changes
    const significantFields = ['title', 'description', 'price', 'propertyType', 'location'];
    const hasSignificantChanges = significantFields.some(field => updateData[field] !== undefined);
    
    if (hasSignificantChanges) {
      updateData.verificationStatus = VERIFICATION_STATUS.PENDING;
    }

    Object.assign(property, updateData);
    await property.save();

    res.json({
      message: 'Property updated successfully',
      property
    });
  } catch (error) {
    console.error('Property update error:', error);
    res.status(500).json({ 
      message: 'Error updating property', 
      error: error.message 
    });
  }
};

// Delete a property
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this property' });
    }

    // Delete images from Cloudinary
    if (property.images && property.images.length > 0) {
      await Promise.all(property.images.map(image => 
        cloudinary.uploader.destroy(image.public_id)
      ));
    }

    await property.deleteOne();

    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    console.error('Property deletion error:', error);
    res.status(500).json({ 
      message: 'Error deleting property', 
      error: error.message 
    });
  }
};

// Save/Unsave property
const toggleSaveProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    const user = await User.findById(req.user._id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const savedIndex = user.savedProperties.indexOf(property._id);
    let message;

    if (savedIndex === -1) {
      // Save property
      user.savedProperties.push(property._id);
      message = 'Property saved successfully';

      // Track interaction
      await RecommendationService.trackPropertyInteraction(
        user._id,
        property._id,
        'save'
      );
    } else {
      // Unsave property
      user.savedProperties.splice(savedIndex, 1);
      message = 'Property unsaved successfully';

      // Track interaction
      await RecommendationService.trackPropertyInteraction(
        user._id,
        property._id,
        'unsave'
      );
    }

    await user.save();

    res.json({
      message,
      savedProperties: user.savedProperties
    });
  } catch (error) {
    console.error('Property save/unsave error:', error);
    res.status(500).json({ 
      message: 'Error saving/unsaving property', 
      error: error.message 
    });
  }
};

// Verify property (admin only)
const verifyProperty = async (req, res) => {
  try {
    const { status } = req.body;
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (!Object.values(VERIFICATION_STATUS).includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status' });
    }

    property.verificationStatus = status;
    await property.save();

    // Notify property owner
    await NotificationService.notifyUser(property.owner, {
      type: 'property_verification',
      message: `Your property "${property.title}" has been ${status}`,
      propertyId: property._id
    });

    res.json({
      message: 'Property verification status updated',
      property
    });
  } catch (error) {
    console.error('Property verification error:', error);
    res.status(500).json({ 
      message: 'Error verifying property', 
      error: error.message 
    });
  }
};

// Get property type categories
const getPropertyTypeCategories = async (req, res) => {
  try {
    res.json(PROPERTY_TYPES);
  } catch (error) {
    console.error('Error fetching property types:', error);
    res.status(500).json({ 
      message: 'Error fetching property types', 
      error: error.message 
    });
  }
};

// Get verification statuses
const getVerificationStatuses = async (req, res) => {
  try {
    res.json(VERIFICATION_STATUS);
  } catch (error) {
    console.error('Error fetching verification statuses:', error);
    res.status(500).json({ 
      message: 'Error fetching verification statuses', 
      error: error.message 
    });
  }
};

module.exports = {
  createProperty,
  searchProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  toggleSaveProperty,
  verifyProperty,
  getPropertyTypeCategories,
  getVerificationStatuses
};
