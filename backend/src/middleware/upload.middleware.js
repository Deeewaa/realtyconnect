const multer = require('multer');
const path = require('path');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Create storage engine for property images
const propertyStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const propertyDir = path.join(uploadsDir, 'properties');
    if (!fs.existsSync(propertyDir)) {
      fs.mkdirSync(propertyDir, { recursive: true });
    }
    cb(null, propertyDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Create storage engine for message attachments
const messageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const messageDir = path.join(uploadsDir, 'messages');
    if (!fs.existsSync(messageDir)) {
      fs.mkdirSync(messageDir, { recursive: true });
    }
    cb(null, messageDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Create multer upload middleware for properties
const propertyUpload = multer({ 
  storage: propertyStorage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB file size limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed.'), false);
    }
  }
});

// Create multer upload middleware for message attachments
const messageUpload = multer({ 
  storage: messageStorage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB file size limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg', 
      'image/png', 
      'image/webp', 
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed types: JPEG, PNG, WebP, PDF, DOC, DOCX'), false);
    }
  }
});

// Middleware to upload multiple property images
const uploadPropertyImages = propertyUpload.array('images', 5); // Max 5 images

// Middleware to upload multiple message attachments
const uploadMessageAttachments = messageUpload.array('attachments', 3); // Max 3 attachments

// Middleware to handle image upload errors
const handleImageUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // A Multer error occurred when uploading.
    return res.status(400).json({
      message: 'File upload error',
      error: err.message
    });
  } else if (err) {
    // An unknown error occurred when uploading.
    return res.status(500).json({
      message: 'Unknown upload error',
      error: err.message
    });
  }
  next();
};

// Function to upload file to Cloudinary
const uploadToCloudinary = async (localFilePath, folder) => {
  try {
    const result = await cloudinary.uploader.upload(localFilePath, {
      folder: `realtyconnect/${folder}`,
      transformation: [
        { 
          width: 1200, 
          height: 800, 
          crop: 'limit' 
        }
      ]
    });
    
    // Optional: Delete local file after upload
    fs.unlinkSync(localFilePath);
    
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return null;
  }
};

module.exports = {
  uploadPropertyImages,
  uploadMessageAttachments,
  handleImageUploadError,
  uploadToCloudinary,
  cloudinary
};
