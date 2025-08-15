const { body, validationResult } = require('express-validator');

// Middleware to check validation errors
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: errors.array() 
    });
  }
  
  next();
};

// Validation rules for different types of requests
const registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3 }).withMessage('Username must be at least 3 characters long')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .trim()
    .isEmail().withMessage('Invalid email address'),
  
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
    .matches(/\d/).withMessage('Password must contain a number')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter'),
  
  body('role')
    .isIn(['buyer', 'seller']).withMessage('Invalid user role'),
  validateRequest
];

const loginValidation = [
  body('email')
    .trim()
    .isEmail().withMessage('Invalid email address'),
  
  body('password')
    .not().isEmpty().withMessage('Password is required'),
  validateRequest
];

const propertyValidation = [
  body('title')
    .trim()
    .isLength({ min: 5 }).withMessage('Title must be at least 5 characters long'),
  
  body('description')
    .trim()
    .isLength({ min: 20 }).withMessage('Description must be at least 20 characters long'),
  
  body('price')
    .isNumeric().withMessage('Price must be a number')
    .isFloat({ min: 0 }).withMessage('Price must be greater than 0'),
  
  body('propertyType')
    .isIn(['house', 'apartment', 'condo', 'land']).withMessage('Invalid property type'),
  
  body('location')
    .custom((value) => {
      if (!value || !value.coordinates || !Array.isArray(value.coordinates)) {
        throw new Error('Location coordinates are required');
      }
      const [longitude, latitude] = value.coordinates;
      if (typeof longitude !== 'number' || typeof latitude !== 'number') {
        throw new Error('Invalid coordinates format');
      }
      if (longitude < -180 || longitude > 180) {
        throw new Error('Invalid longitude value');
      }
      if (latitude < -90 || latitude > 90) {
        throw new Error('Invalid latitude value');
      }
      return true;
    }),
  validateRequest
];

const validatePropertyInteraction = [
  body('interactionType')
    .isIn(['view', 'save', 'inquiry']).withMessage('Invalid interaction type'),
  validateRequest
];

const validateNotificationCreation = [
  body('recipient')
    .not().isEmpty().withMessage('Recipient is required'),
  
  body('type')
    .isIn(['property_update', 'message', 'system']).withMessage('Invalid notification type'),
  
  body('content')
    .trim()
    .isLength({ min: 1 }).withMessage('Content is required'),
  validateRequest
];

module.exports = {
  registerValidation,
  loginValidation,
  propertyValidation,
  validatePropertyInteraction,
  validateNotificationCreation
};
