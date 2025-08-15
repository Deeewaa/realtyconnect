const mongoose = require('mongoose');

// Enum for payment and subscription statuses
const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

const SUBSCRIPTION_STATUS = {
  ACTIVE: 'active',
  CANCELED: 'canceled',
  EXPIRED: 'expired',
  PENDING: 'pending'
};

const SUBSCRIPTION_TIERS = {
  BASIC: 'basic',
  PREMIUM: 'premium',
  ENTERPRISE: 'enterprise'
};

const MOBILE_MONEY_PROVIDERS = {
  MTN: 'mtn_mobile_money',
  AIRTEL: 'airtel_mobile_money'
};

const PaymentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'UGX', // Ugandan Shilling
    enum: ['UGX', 'RWF', 'KES'] // Common East African currencies
  },
  paymentMethod: {
    type: String,
    enum: [
      ...Object.values(MOBILE_MONEY_PROVIDERS),
      'bank_transfer',
      'credit_card', 
      'paypal', 
      'stripe'
    ],
    required: true
  },
  phoneNumber: {
    type: String,
    validate: {
      validator: function(v) {
        // Validate phone number for MTN and Airtel
        return /^(07[2-8]|07[0-1]|07[9])\d{7}$/.test(v);
      },
      message: props => `${props.value} is not a valid mobile money phone number!`
    }
  },
  paymentGatewayId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: Object.values(PAYMENT_STATUS),
    default: PAYMENT_STATUS.PENDING
  },
  type: {
    type: String,
    enum: ['one_time', 'subscription'],
    required: true
  },
  description: {
    type: String
  },
  transactionReference: {
    type: String,
    unique: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, { timestamps: true });

// Pagination method
PaymentSchema.statics.paginate = async function(filter, options) {
  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  const totalDocs = await this.countDocuments(filter);
  const totalPages = Math.ceil(totalDocs / limit);

  const docs = await this.find(filter)
    .skip(skip)
    .limit(limit)
    .sort(options.sort || { createdAt: -1 })
    .populate(options.populate || {});

  return {
    docs,
    totalDocs,
    limit,
    page,
    totalPages
  };
};

const SubscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tier: {
    type: String,
    enum: Object.values(SUBSCRIPTION_TIERS),
    required: true,
    default: SUBSCRIPTION_TIERS.BASIC
  },
  status: {
    type: String,
    enum: Object.values(SUBSCRIPTION_STATUS),
    default: SUBSCRIPTION_STATUS.PENDING
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
  },
  billingCycle: {
    type: String,
    enum: ['monthly', 'annually'],
    default: 'monthly'
  },
  currentPeriodStart: {
    type: Date,
    default: Date.now
  },
  currentPeriodEnd: {
    type: Date
  },
  payments: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  }],
  features: {
    type: [String],
    default: []
  },
  maxListings: {
    type: Number,
    default: 3
  },
  allowedPropertyTypes: {
    type: [String],
    default: ['residential']
  }
}, { timestamps: true });

// Pre-save hook for subscription to calculate end dates
SubscriptionSchema.pre('save', function(next) {
  if (!this.endDate) {
    const cycleMonths = this.billingCycle === 'annually' ? 12 : 1;
    this.endDate = new Date(this.startDate.getTime());
    this.endDate.setMonth(this.endDate.getMonth() + cycleMonths);
  }

  if (!this.currentPeriodEnd) {
    this.currentPeriodEnd = this.endDate;
  }

  // Set features based on tier
  switch (this.tier) {
    case SUBSCRIPTION_TIERS.BASIC:
      this.features = ['basic_search', 'save_listings'];
      this.maxListings = 3;
      this.allowedPropertyTypes = ['residential'];
      break;
    case SUBSCRIPTION_TIERS.PREMIUM:
      this.features = [
        'basic_search', 
        'save_listings', 
        'advanced_search', 
        'analytics', 
        'priority_support'
      ];
      this.maxListings = 10;
      this.allowedPropertyTypes = ['residential', 'commercial'];
      break;
    case SUBSCRIPTION_TIERS.ENTERPRISE:
      this.features = [
        'basic_search', 
        'save_listings', 
        'advanced_search', 
        'analytics', 
        'priority_support', 
        'custom_reports', 
        'dedicated_account_manager'
      ];
      this.maxListings = 50;
      this.allowedPropertyTypes = ['residential', 'commercial', 'industrial', 'land'];
      break;
  }

  next();
});

// Static method to get subscription tier details
SubscriptionSchema.statics.getTierDetails = function(tier) {
  const tierDetails = {
    [SUBSCRIPTION_TIERS.BASIC]: {
      price: 9.99,
      description: 'Perfect for individual property seekers',
      features: ['Basic Search', 'Save Listings']
    },
    [SUBSCRIPTION_TIERS.PREMIUM]: {
      price: 29.99,
      description: 'Advanced features for serious property hunters',
      features: [
        'Basic Search', 
        'Save Listings', 
        'Advanced Search', 
        'Property Analytics', 
        'Priority Support'
      ]
    },
    [SUBSCRIPTION_TIERS.ENTERPRISE]: {
      price: 99.99,
      description: 'Comprehensive solution for real estate professionals',
      features: [
        'Basic Search', 
        'Save Listings', 
        'Advanced Search', 
        'Property Analytics', 
        'Priority Support', 
        'Custom Reports', 
        'Dedicated Account Manager'
      ]
    }
  };

  return tierDetails[tier] || null;
};

const Payment = mongoose.model('Payment', PaymentSchema);
const Subscription = mongoose.model('Subscription', SubscriptionSchema);

module.exports = {
  Payment,
  Subscription,
  PAYMENT_STATUS,
  SUBSCRIPTION_STATUS,
  SUBSCRIPTION_TIERS,
  MOBILE_MONEY_PROVIDERS
};
