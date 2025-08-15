const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const { 
  authMiddleware, 
  checkRole 
} = require('../middleware/auth.middleware');

// Create payment intent for subscription
router.post('/intent', 
  authMiddleware,
  (req, res) => paymentController.createPaymentIntent(req, res)
);

// Process subscription
router.post('/subscribe', 
  authMiddleware,
  (req, res) => paymentController.processSubscription(req, res)
);

// Cancel current subscription
router.post('/cancel', 
  authMiddleware,
  (req, res) => paymentController.cancelSubscription(req, res)
);

// Get current subscription
router.get('/current', 
  authMiddleware,
  (req, res) => paymentController.getCurrentSubscription(req, res)
);

// Get subscription tiers
router.get('/tiers', 
  (req, res) => paymentController.getSubscriptionTiers(req, res)
);

// Get payment history
router.get('/history', 
  authMiddleware,
  (req, res) => paymentController.getPaymentHistory(req, res)
);

// Stripe webhook (public route, but verified by Stripe signature)
router.post('/webhook', 
  (req, res) => paymentController.handleStripeWebhook(req, res)
);

// Mobile Money Routes
router.post('/mobile-money/initiate', 
  authMiddleware,
  (req, res) => paymentController.initiateMobileMoneyPayment(req, res)
);

router.post('/mobile-money/verify', 
  authMiddleware,
  (req, res) => paymentController.verifyMobileMoneyPayment(req, res)
);

// Get mobile money providers
router.get('/mobile-money/providers', 
  (req, res) => paymentController.getMobileMoneyProviders(req, res)
);

// Payment callback route (for mobile money and other providers)
router.post('/callback', 
  (req, res) => paymentController.handlePaymentCallback(req, res)
);

module.exports = router;
