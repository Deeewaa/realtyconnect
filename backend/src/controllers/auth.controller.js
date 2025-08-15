const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const winston = require('winston');

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Initialize Supabase client with service role key for more permissions
const supabase = createClient(
  process.env.SUPABASE_URL || '', 
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

// Validate Supabase credentials
const validateSupabaseCredentials = () => {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    logger.error('Missing Supabase URL');
    throw new Error('Supabase URL is not configured');
  }

  if (!serviceRoleKey) {
    logger.error('Missing Supabase Service Role Key');
    throw new Error('Supabase Service Role Key is not configured');
  }

  // Basic URL validation
  try {
    new URL(url);
  } catch (error) {
    logger.error('Invalid Supabase URL format', { url, error: error.message });
    throw new Error('Invalid Supabase URL format');
  }
};

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// Register a new user using Supabase
const registerUser = async (req, res) => {
  try {
    // Validate Supabase credentials before proceeding
    validateSupabaseCredentials();

    const { email, password, username, role, firstName, lastName } = req.body;

    // Use Supabase to sign up the user
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) {
      logger.error('Supabase registration error', { 
        email, 
        errorMessage: error.message, 
        errorDetails: error 
      });

      return res.status(400).json({ message: error.message });
    }

    // Create new user
    const newUser = new User({
      username,
      email,
      role,
      firstName,
      lastName
    });

    // Save user
    await newUser.save();

    // Generate token
    const token = generateToken(newUser._id);

    // Return user info and token (excluding password)
    const userResponse = {
      _id: newUser._id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      firstName: newUser.firstName,
      lastName: newUser.lastName
    };

    logger.info('Successful registration', { 
      email: userResponse.email, 
      userId: userResponse._id 
    });

    res.status(201).json({
      user: userResponse,
      token
    });
  } catch (error) {
    logger.error('Registration process error', { 
      errorMessage: error.message, 
      errorStack: error.stack 
    });

    console.error('Error registering user:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Login user using Supabase
const loginUser = async (req, res) => {
  try {
    // Validate Supabase credentials before proceeding
    validateSupabaseCredentials();

    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      logger.warn('Login attempt with missing credentials', { email });
      return res.status(400).json({ message: 'Email and password are required' });
    }

    logger.info(`Login attempt for email: ${email}`);

    try {
      // Detailed Supabase authentication
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      // Comprehensive logging of authentication attempt
      logger.info('Supabase authentication attempt', { 
        email, 
        hasData: !!data, 
        hasError: !!error 
      });

      if (error) {
        logger.error('Supabase authentication error', { 
          email, 
          errorMessage: error.message, 
          errorDetails: error 
        });

        return res.status(401).json({ 
          message: 'Authentication failed',
          details: error.message
        });
      }

      // Verify user exists in MongoDB
      const user = await User.findOne({ email });

      if (!user) {
        logger.warn(`User not found in database: ${email}`);
        return res.status(401).json({ message: 'User not found' });
      }

      // Generate token
      const token = generateToken(user._id);

      // Return user info and token (excluding password)
      const userResponse = {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      };

      logger.info('Successful login', { 
        email: userResponse.email, 
        userId: userResponse._id 
      });

      res.json({
        user: userResponse,
        token
      });

    } catch (supabaseError) {
      logger.error('Unexpected Supabase error', { 
        email, 
        errorMessage: supabaseError.message, 
        errorStack: supabaseError.stack 
      });

      res.status(500).json({ 
        message: 'Internal server error during authentication',
        error: supabaseError.message
      });
    }
  } catch (error) {
    logger.error('Login process error', { 
      errorMessage: error.message, 
      errorStack: error.stack 
    });

    console.error('Login process error:', error);
    res.status(500).json({ 
      message: 'Server error during login',
      error: error.message 
    });
  }
};

// Get current user profile
const getUserProfile = async (req, res) => {
  try {
    // req.user is set by the auth middleware
    const user = await User.findById(req.user._id)
      .select('-password')
      .populate('properties')
      .populate('savedProperties');

    if (!user) {
      logger.warn('User not found in database');
      return res.status(404).json({ message: 'User not found' });
    }

    logger.info('Successful profile fetch', { 
      email: user.email, 
      userId: user._id 
    });

    res.json(user);
  } catch (error) {
    logger.error('Profile fetch error', { 
      errorMessage: error.message, 
      errorStack: error.stack 
    });

    console.error('Profile fetch error:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

// Update user profile
const updateUserProfile = async (req, res) => {
  try {
    const { firstName, lastName, phone, profileImage } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id, 
      { 
        firstName, 
        lastName, 
        phone, 
        profileImage 
      },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      logger.warn('User not found in database');
      return res.status(404).json({ message: 'User not found' });
    }

    logger.info('Successful profile update', { 
      email: user.email, 
      userId: user._id 
    });

    res.json(user);
  } catch (error) {
    logger.error('Profile update error', { 
      errorMessage: error.message, 
      errorStack: error.stack 
    });

    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile
};
