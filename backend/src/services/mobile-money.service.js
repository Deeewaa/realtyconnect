const axios = require('axios');
const { Payment, PAYMENT_STATUS, MOBILE_MONEY_PROVIDERS } = require('../models/payment.model');
const notificationService = require('./notification.service');
const emailService = require('./email.service');

class MobileMoneyService {
  constructor() {
    this.emailService = emailService;
    this.notificationService = notificationService;
    this.paymentGatewayBaseUrl = process.env.PAYMENT_GATEWAY_URL || 'https://api.paystack.co'; // Example gateway
  }

  // Initiate mobile money payment
  async initiatePayment(user, amount, options = {}) {
    const { 
      phoneNumber, 
      provider = MOBILE_MONEY_PROVIDERS.AIRTEL,
      currency = process.env.CURRENCY || 'ZMW',
      description = 'RealtyConnect Payment'
    } = options;

    try {
      // Validate phone number based on provider
      this.validatePhoneNumber(phoneNumber, provider);

      // Create payment record
      const payment = new Payment({
        user: user._id,
        amount,
        currency,
        paymentMethod: provider,
        phoneNumber,
        status: PAYMENT_STATUS.PENDING,
        type: 'subscription',
        description
      });

      // Initialize provider-specific payment
      let transactionResponse;
      if (provider === MOBILE_MONEY_PROVIDERS.AIRTEL) {
        transactionResponse = await this.initiateAirtelMoneyPayment(amount, phoneNumber, payment._id);
      } else if (provider === MOBILE_MONEY_PROVIDERS.MTN) {
        transactionResponse = await this.initiateMTNMoneyPayment(amount, phoneNumber, payment._id);
      } else {
        throw new Error('Unsupported payment provider');
      }

      // Update payment with provider details
      payment.paymentGatewayId = transactionResponse.transactionId;
      payment.transactionReference = transactionResponse.reference;
      await payment.save();

      // Send notification
      await this.notificationService.createNotification({
        recipient: user._id,
        type: 'payment_initiated',
        content: `Your payment of ${currency} ${amount} has been initiated. Please check your phone for the payment prompt.`,
        relatedEntity: {
          type: 'payment',
          id: payment._id
        }
      });

      return {
        success: true,
        data: {
          paymentId: payment._id,
          transactionId: transactionResponse.transactionId,
          reference: transactionResponse.reference,
          status: payment.status
        }
      };
    } catch (error) {
      console.error('Mobile money payment initiation error:', error);
      throw error;
    }
  }

  // Verify mobile money payment
  async verifyPayment(paymentId) {
    try {
      const payment = await Payment.findById(paymentId);
      if (!payment) {
        throw new Error('Payment not found');
      }

      let verificationResponse;
      if (payment.paymentMethod === MOBILE_MONEY_PROVIDERS.AIRTEL) {
        verificationResponse = await this.verifyAirtelMoneyPayment(payment.paymentGatewayId);
      } else if (payment.paymentMethod === MOBILE_MONEY_PROVIDERS.MTN) {
        verificationResponse = await this.verifyMTNMoneyPayment(payment.paymentGatewayId);
      } else {
        throw new Error('Unsupported payment provider');
      }

      // Update payment status
      payment.status = verificationResponse.status;
      payment.verificationData = verificationResponse.data;
      await payment.save();

      // Send notification
      await this.notificationService.createNotification({
        recipient: payment.user,
        type: 'payment_status',
        content: `Your payment of ${payment.currency} ${payment.amount} is ${payment.status}.`,
        relatedEntity: {
          type: 'payment',
          id: payment._id
        }
      });

      return {
        success: true,
        data: {
          paymentId: payment._id,
          status: payment.status,
          verificationData: payment.verificationData
        }
      };
    } catch (error) {
      console.error('Mobile money payment verification error:', error);
      throw error;
    }
  }

  // Validate phone number format based on provider
  validatePhoneNumber(phoneNumber, provider) {
    if (!phoneNumber) {
      throw new Error('Phone number is required');
    }

    let regex;
    switch (provider) {
      case MOBILE_MONEY_PROVIDERS.AIRTEL:
        regex = /^(?:\+26)?097[0-9]{7}$/;
        break;
      case MOBILE_MONEY_PROVIDERS.MTN:
        regex = /^(?:\+26)?096[0-9]{7}$/;
        break;
      default:
        throw new Error('Invalid provider');
    }

    if (!regex.test(phoneNumber)) {
      throw new Error('Invalid phone number format for selected provider');
    }
  }

  // Airtel Money Integration
  async initiateAirtelMoneyPayment(amount, phoneNumber, paymentId) {
    try {
      const response = await axios.post(`${this.paymentGatewayBaseUrl}/airtel/collect`, {
        amount,
        phoneNumber,
        reference: `RC-${paymentId}`,
        currency: process.env.CURRENCY || 'ZMW'
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.AIRTEL_MONEY_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        transactionId: response.data.transactionId,
        reference: response.data.reference
      };
    } catch (error) {
      console.error('Airtel Money payment error:', error);
      throw new Error('Failed to initiate Airtel Money payment');
    }
  }

  // MTN Mobile Money Integration
  async initiateMTNMoneyPayment(amount, phoneNumber, paymentId) {
    try {
      const response = await axios.post(`${this.paymentGatewayBaseUrl}/mtn/collect`, {
        amount,
        phoneNumber,
        reference: `RC-${paymentId}`,
        currency: process.env.CURRENCY || 'ZMW'
      }, {
        headers: {
          'Authorization': `Bearer ${process.env.MTN_MONEY_API_KEY}`,
          'Content-Type': 'application/json'
        }
      });

      return {
        transactionId: response.data.transactionId,
        reference: response.data.reference
      };
    } catch (error) {
      console.error('MTN Money payment error:', error);
      throw new Error('Failed to initiate MTN Money payment');
    }
  }

  // Verify Airtel Money payment
  async verifyAirtelMoneyPayment(transactionId) {
    try {
      const response = await axios.get(`${this.paymentGatewayBaseUrl}/airtel/status/${transactionId}`, {
        headers: {
          'Authorization': `Bearer ${process.env.AIRTEL_MONEY_API_KEY}`
        }
      });

      return {
        status: response.data.status,
        data: response.data
      };
    } catch (error) {
      console.error('Airtel Money verification error:', error);
      throw new Error('Failed to verify Airtel Money payment');
    }
  }

  // Verify MTN Money payment
  async verifyMTNMoneyPayment(transactionId) {
    try {
      const response = await axios.get(`${this.paymentGatewayBaseUrl}/mtn/status/${transactionId}`, {
        headers: {
          'Authorization': `Bearer ${process.env.MTN_MONEY_API_KEY}`
        }
      });

      return {
        status: response.data.status,
        data: response.data
      };
    } catch (error) {
      console.error('MTN Money verification error:', error);
      throw new Error('Failed to verify MTN Money payment');
    }
  }

  // Handle payment callback
  async handlePaymentCallback(callbackData) {
    try {
      const payment = await Payment.findOne({
        paymentGatewayId: callbackData.transactionId
      });

      if (!payment) {
        throw new Error('Payment not found');
      }

      // Update payment status
      payment.status = callbackData.status;
      payment.callbackData = callbackData;
      await payment.save();

      // Send notification
      await this.notificationService.createNotification({
        recipient: payment.user,
        type: 'payment_status',
        content: `Your payment of ${payment.currency} ${payment.amount} is ${payment.status}.`,
        relatedEntity: {
          type: 'payment',
          id: payment._id
        }
      });

      return {
        success: true,
        data: {
          paymentId: payment._id,
          status: payment.status
        }
      };
    } catch (error) {
      console.error('Payment callback error:', error);
      throw error;
    }
  }
}

module.exports = new MobileMoneyService();
