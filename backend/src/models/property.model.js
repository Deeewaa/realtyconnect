const mongoose = require('mongoose');

const PROPERTY_TYPES = {
  RESIDENTIAL: {
    HOUSE: 'house',
    APARTMENT: 'apartment',
    CONDO: 'condo',
    TOWNHOUSE: 'townhouse'
  },
  COMMERCIAL: {
    OFFICE: 'office',
    RETAIL: 'retail',
    WAREHOUSE: 'warehouse'
  },
  LAND: {
    AGRICULTURAL: 'agricultural',
    RESIDENTIAL_LAND: 'residential_land',
    COMMERCIAL_LAND: 'commercial_land'
  }
};

const PROPERTY_LISTING_TYPES = {
  SALE: 'sale',
  RENT: 'rent',
  LEASE: 'lease'
};

const VERIFICATION_STATUS = {
  UNVERIFIED: 'unverified',
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected'
};

const PropertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 10,
    maxlength: 1000
  },
  propertyType: {
    type: String,
    required: true,
    enum: [
      ...Object.values(PROPERTY_TYPES.RESIDENTIAL),
      ...Object.values(PROPERTY_TYPES.COMMERCIAL),
      ...Object.values(PROPERTY_TYPES.LAND)
    ]
  },
  listingType: {
    type: String,
    required: true,
    enum: Object.values(PROPERTY_LISTING_TYPES)
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: function(v) {
          return Array.isArray(v) && v.length === 2 &&
                 v[0] >= -180 && v[0] <= 180 &&
                 v[1] >= -90 && v[1] <= 90;
        },
        message: '{VALUE} is not a valid [longitude, latitude] pair!'
      }
    },
    address: {
      street: String,
      city: {
        type: String,
        required: true
      },
      state: {
        type: String,
        required: true
      },
      country: {
        type: String,
        required: true
      },
      zipCode: String
    }
  },
  features: {
    bedrooms: {
      type: Number,
      min: 0
    },
    bathrooms: {
      type: Number,
      min: 0
    },
    area: {
      type: Number,
      min: 0
    },
    yearBuilt: Number,
    parking: Boolean,
    furnished: Boolean,
    petFriendly: Boolean,
    garden: Boolean,
    swimmingPool: Boolean,
    securitySystem: Boolean
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    caption: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'under_contract', 'sold', 'rented', 'inactive'],
    default: 'available'
  },
  verificationStatus: {
    type: String,
    enum: Object.values(VERIFICATION_STATUS),
    default: VERIFICATION_STATUS.UNVERIFIED
  },
  views: {
    type: Number,
    default: 0
  },
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create indexes
PropertySchema.index({ location: '2dsphere' });
PropertySchema.index({ 
  title: 'text', 
  description: 'text',
  'location.address.city': 'text',
  'location.address.state': 'text'
});

// Virtual for property age
PropertySchema.virtual('age').get(function() {
  if (!this.features?.yearBuilt) return null;
  const currentYear = new Date().getFullYear();
  return currentYear - this.features.yearBuilt;
});

// Static method to get property type categories
PropertySchema.statics.getPropertyTypeCategories = function() {
  return PROPERTY_TYPES;
};

// Static method to get verification statuses
PropertySchema.statics.getVerificationStatuses = function() {
  return VERIFICATION_STATUS;
};

// Pagination method
PropertySchema.statics.paginate = async function(filter = {}, options = {}) {
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const skip = (page - 1) * limit;
  const sort = options.sort || { createdAt: -1 };

  const query = this.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(limit);

  if (options.populate) {
    query.populate(options.populate);
  }

  const [results, total] = await Promise.all([
    query.exec(),
    this.countDocuments(filter)
  ]);

  return {
    results,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    total
  };
};

const Property = mongoose.model('Property', PropertySchema);

module.exports = {
  Property,
  PROPERTY_TYPES,
  PROPERTY_LISTING_TYPES,
  VERIFICATION_STATUS
};
