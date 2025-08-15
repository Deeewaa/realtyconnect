const PaymentService = require('../services/payment.service');
const MobileMoneyService = require('../services/mobile-money.service');
const { 
  SUBSCRIPTION_TIERS, 
  MOBILE_MONEY_PROVIDERS 
} = require('../models/payment.model');

class PaymentController {
  // Create payment intent for subscription
  async createPaymentIntent(req, res) {
    try {
      const { tier = SUBSCRIPTION_TIERS.BASIC, billingCycle = 'monthly' } = req.body;
      const user = req.user;

      // Get tier details for pricing
      const tierDetails = require('../models/payment.model').Subscription.getTierDetails(tier);
      
      if (!tierDetails) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid subscription tier' 
        });
      }

      // Calculate price based on billing cycle
      const price = billingCycle === 'annually' 
        ? tierDetails.price * 10.5  // 10.5 months price for annual
        : tierDetails.price;

      const paymentIntent = await PaymentService.createPaymentIntent(
        user, 
        price
      );

      res.json({
        success: true,
        data: paymentIntent
      });
    } catch (error) {
      console.error('Payment intent creation error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to create payment intent' 
      });
    }
  }

  // Process payment and create subscription
  async processSubscription(req, res) {
    try {
      const { 
        paymentIntentId, 
        tier = SUBSCRIPTION_TIERS.BASIC, 
        billingCycle = 'monthly',
        paymentMethod 
      } = req.body;
      const user = req.user;

      // Process payment
      const payment = await PaymentService.processPayment(
        paymentIntentId, 
        paymentMethod
      );

      // Create subscription
      const subscription = await PaymentService.createSubscription(
        user, 
        tier, 
        billingCycle
      );

      res.json({
        success: true,
        data: {
          payment,
          subscription
        }
      });
    } catch (error) {
      console.error('Subscription processing error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to process subscription' 
      });
    }
  }

  // Cancel current subscription
  async cancelSubscription(req, res) {
    try {
      const user = req.user;

      const canceledSubscription = await PaymentService.cancelSubscription(user);

      res.json({
        success: true,
        data: canceledSubscription
      });
    } catch (error) {
      console.error('Subscription cancellation error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to cancel subscription' 
      });
    }
  }

  // Get current subscription
  async getCurrentSubscription(req, res) {
    try {
      const user = req.user;

      const subscription = await PaymentService.getCurrentSubscription(user);

      res.json({
        success: true,
        data: subscription || null
      });
    } catch (error) {
      console.error('Get subscription error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve subscription' 
      });
    }
  }

  // Get subscription tiers
  async getSubscriptionTiers(req, res) {
    try {
      const tiers = Object.values(SUBSCRIPTION_TIERS).map(tier => 
        require('../models/payment.model').Subscription.getTierDetails(tier)
      );

      res.json({
        success: true,
        data: tiers
      });
    } catch (error) {
      console.error('Get subscription tiers error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve subscription tiers' 
      });
    }
  }

  // Get payment history
  async getPaymentHistory(req, res) {
    try {
      const user = req.user;
      const { page = 1, limit = 10 } = req.query;

      const paymentHistory = await PaymentService.getPaymentHistory(
        user, 
        parseInt(page), 
        parseInt(limit)
      );

      res.json({
        success: true,
        data: paymentHistory
      });
    } catch (error) {
      console.error('Payment history retrieval error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve payment history' 
      });
    }
  }

  // Stripe webhook handler
  async handleStripeWebhook(req, res) {
    const sig = req.headers['stripe-signature'];

    try {
      const event = stripe.webhooks.constructEvent(
        req.rawBody, 
        sig, 
        process.env.STRIPE_WEBHOOK_SECRET
      );

      await PaymentService.handleStripeWebhook(event);

      res.json({ received: true });
    } catch (error) {
      console.error('Stripe webhook error:', error);
      res.status(400).send(`Webhook Error: ${error.message}`);
    }
  }

  // Initiate mobile money payment
  async initiateMobileMoneyPayment(req, res) {
    try {
      const { 
        tier = SUBSCRIPTION_TIERS.BASIC, 
        billingCycle = 'monthly',
        phoneNumber,
        provider = MOBILE_MONEY_PROVIDERS.MTN
      } = req.body;
      const user = req.user;

      // Get tier details for pricing
      const tierDetails = require('../models/payment.model').Subscription.getTierDetails(tier);
      
      if (!tierDetails) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid subscription tier' 
        });
      }

      // Calculate price based on billing cycle
      const price = billingCycle === 'annually' 
        ? tierDetails.price * 10.5  // 10.5 months price for annual
        : tierDetails.price;

      // Initiate mobile money payment
      const paymentInitiation = await MobileMoneyService.initiatePayment(
        user, 
        price, 
        {
          phoneNumber,
          provider,
          description: `${tier} Subscription - ${billingCycle}`
        }
      );

      res.json({
        success: true,
        data: {
          ...paymentInitiation,
          tier,
          billingCycle
        }
      });
    } catch (error) {
      console.error('Mobile money payment initiation error:', error);
      res.status(500).json({ 
        success: false, 
        message: error.message || 'Failed to initiate mobile money payment' 
      });
    }
  }

  // Verify mobile money payment
  async verifyMobileMoneyPayment(req, res) {
    try {
      const { 
        transactionReference, 
        tier, 
        billingCycle 
      } = req.body;
      const user = req.user;

      // Verify payment
      const payment = await MobileMoneyService.verifyPayment(
        transactionReference
      );

      // Create subscription if payment successful
      const subscription = await PaymentService.createSubscription(
        user, 
        tier, 
        billingCycle
      );

      res.json({
        success: true,
        data: {
          payment,
          subscription
        }
      });
    } catch (error) {
      console.error('Mobile money payment verification error:', error);
      res.status(500).json({ 
        success: false, 
        message: error.message || 'Failed to verify mobile money payment' 
      });
    }
  }

  // Get mobile money providers
  async getMobileMoneyProviders(req, res) {
    try {
      res.json({
        success: true,
        data: Object.values(MOBILE_MONEY_PROVIDERS)
      });
    } catch (error) {
      console.error('Mobile money providers retrieval error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to retrieve mobile money providers' 
      });
    }
  }
}

module.exports = new PaymentController();
