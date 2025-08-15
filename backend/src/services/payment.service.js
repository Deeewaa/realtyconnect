const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { Payment, Subscription, PAYMENT_STATUS, SUBSCRIPTION_STATUS, SUBSCRIPTION_TIERS } = require('../models/payment.model');
const User = require('../models/user.model');
const notificationService = require('./notification.service');
const emailService = require('./email.service');

class PaymentService {
  constructor() {
    this.emailService = emailService;
    this.notificationService = notificationService;
  }

  // Create a Stripe payment intent
  async createPaymentIntent(user, amount, currency = 'usd') {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency,
        customer: user.stripeCustomerId,
        payment_method_types: ['card'],
        metadata: { 
          userId: user._id.toString(),
          type: 'subscription'
        }
      });

      return {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id
      };
    } catch (error) {
      console.error('Payment intent creation error:', error);
      throw new Error('Failed to create payment intent');
    }
  }

  // Process successful payment
  async processPayment(paymentIntentId, paymentMethod) {
    try {
      // Retrieve payment intent from Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      
      // Create payment record in our database
      const payment = new Payment({
        user: paymentIntent.metadata.userId,
        amount: paymentIntent.amount / 100, // Convert back to dollars
        currency: paymentIntent.currency,
        paymentMethod: paymentMethod,
        paymentGatewayId: paymentIntentId,
        status: PAYMENT_STATUS.COMPLETED,
        type: paymentIntent.metadata.type
      });

      await payment.save();

      // Create notification
      await this.notificationService.createNotification({
        recipient: payment.user,
        type: 'payment_success',
        content: `Your payment of ${payment.currency.toUpperCase()} ${payment.amount} has been processed successfully.`,
        priority: 'high'
      });

      // Send email confirmation
      const user = await User.findById(payment.user);
      if (user && user.email) {
        await this.emailService.sendSubscriptionEmail(user, {
          tier: 'Premium',
          duration: '1 Month',
          amount: payment.amount,
          currency: payment.currency
        });
      }

      return payment;
    } catch (error) {
      console.error('Payment processing error:', error);
      throw new Error('Failed to process payment');
    }
  }

  // Create or update subscription
  async createSubscription(userId, tier, paymentId) {
    try {
      // Get subscription details
      const subscriptionDetails = SUBSCRIPTION_TIERS[tier];
      if (!subscriptionDetails) {
        throw new Error('Invalid subscription tier');
      }

      // Calculate expiration date
      const expirationDate = new Date();
      expirationDate.setMonth(expirationDate.getMonth() + 1); // 1 month subscription

      // Create or update subscription
      const subscription = await Subscription.findOneAndUpdate(
        { user: userId },
        {
          $set: {
            tier: tier,
            status: SUBSCRIPTION_STATUS.ACTIVE,
            features: subscriptionDetails.features,
            startDate: new Date(),
            expirationDate: expirationDate,
            lastPayment: paymentId
          }
        },
        { upsert: true, new: true }
      );

      // Create notification
      await this.notificationService.createNotification({
        recipient: userId,
        type: 'subscription_activated',
        content: `Your ${tier} subscription has been activated successfully.`,
        priority: 'high'
      });

      return subscription;
    } catch (error) {
      console.error('Subscription creation error:', error);
      throw new Error('Failed to create subscription');
    }
  }

  // Cancel subscription
  async cancelSubscription(userId) {
    try {
      const subscription = await Subscription.findOne({ user: userId });
      
      if (!subscription) {
        throw new Error('No active subscription found');
      }

      subscription.status = SUBSCRIPTION_STATUS.CANCELLED;
      subscription.cancellationDate = new Date();
      await subscription.save();

      // Create notification
      await this.notificationService.createNotification({
        recipient: userId,
        type: 'subscription_cancelled',
        content: 'Your subscription has been cancelled. You will have access to premium features until the end of your billing period.',
        priority: 'medium'
      });

      return subscription;
    } catch (error) {
      console.error('Subscription cancellation error:', error);
      throw new Error('Failed to cancel subscription');
    }
  }

  // Check subscription status
  async checkSubscriptionStatus(userId) {
    try {
      const subscription = await Subscription.findOne({ user: userId });
      
      if (!subscription) {
        return { hasSubscription: false };
      }

      const now = new Date();
      const isExpired = now > subscription.expirationDate;
      
      if (isExpired && subscription.status === SUBSCRIPTION_STATUS.ACTIVE) {
        subscription.status = SUBSCRIPTION_STATUS.EXPIRED;
        await subscription.save();

        // Create notification
        await this.notificationService.createNotification({
          recipient: userId,
          type: 'subscription_expired',
          content: 'Your subscription has expired. Renew now to continue enjoying premium features.',
          priority: 'high'
        });
      }

      return {
        hasSubscription: true,
        subscription: subscription
      };
    } catch (error) {
      console.error('Subscription status check error:', error);
      throw new Error('Failed to check subscription status');
    }
  }

  // Get user's current subscription
  async getCurrentSubscription(user) {
    try {
      const subscription = await Subscription.findOne({
        user: user._id,
        status: SUBSCRIPTION_STATUS.ACTIVE
      }).populate('payments');

      return subscription;
    } catch (error) {
      console.error('Get subscription error:', error);
      throw new Error('Failed to retrieve subscription');
    }
  }

  // List payment history
  async getPaymentHistory(user, page = 1, limit = 10) {
    try {
      const options = {
        page,
        limit,
        sort: { createdAt: -1 },
        populate: { path: 'user', select: 'username email' }
      };

      const paymentHistory = await Payment.paginate(
        { user: user._id }, 
        options
      );

      return paymentHistory;
    } catch (error) {
      console.error('Payment history retrieval error:', error);
      throw new Error('Failed to retrieve payment history');
    }
  }

  // Webhook handler for Stripe events
  async handleStripeWebhook(event) {
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        await this.processPayment(
          paymentIntent.id, 
          'stripe'
        );
        break;

      case 'invoice.payment_succeeded':
        const invoice = event.data.object;
        // Handle recurring subscription payment
        break;

      case 'customer.subscription.deleted':
        // Handle subscription cancellation
        break;

      default:
        console.log(`Unhandled event type ${event.type}`);
    }
  }
}

module.exports = new PaymentService();
