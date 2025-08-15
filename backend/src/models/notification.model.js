const mongoose = require('mongoose');

// Enum for notification types
const NOTIFICATION_TYPES = {
  PROPERTY_SAVED: 'property_saved',
  PROPERTY_INQUIRY: 'property_inquiry',
  PROPERTY_VERIFIED: 'property_verified',
  PAYMENT_RECEIVED: 'payment_received',
  SUBSCRIPTION_UPDATED: 'subscription_updated',
  MESSAGE_RECEIVED: 'message_received'
};

// Enum for notification priorities
const NOTIFICATION_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high'
};

const NotificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  type: {
    type: String,
    enum: Object.values(NOTIFICATION_TYPES),
    required: true
  },
  content: {
    type: String,
    required: true
  },
  relatedEntity: {
    entityType: {
      type: String,
      enum: ['Property', 'Payment', 'Subscription', 'Message']
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId
    }
  },
  priority: {
    type: String,
    enum: Object.values(NOTIFICATION_PRIORITIES),
    default: 'low'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Pagination method
NotificationSchema.statics.paginate = async function(filter, options) {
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

const Notification = mongoose.model('Notification', NotificationSchema);

module.exports = {
  Notification,
  NOTIFICATION_TYPES,
  NOTIFICATION_PRIORITIES
};
