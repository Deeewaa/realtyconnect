const express = require('express');
const router = express.Router();
const { 
  sendMessage,
  getUserConversations,
  getConversationMessages,
  deleteConversation
} = require('../controllers/message.controller');
const { 
  authMiddleware 
} = require('../middleware/auth.middleware');
const { 
  uploadMessageAttachments,
  handleImageUploadError 
} = require('../middleware/upload.middleware');

// Send a message (authenticated users)
router.post('/', 
  authMiddleware, 
  uploadMessageAttachments,
  handleImageUploadError,
  sendMessage
);

// Get user's conversations (authenticated users)
router.get('/conversations', 
  authMiddleware, 
  getUserConversations
);

// Get messages in a specific conversation (authenticated users)
router.get('/conversations/:conversationId/messages', 
  authMiddleware, 
  getConversationMessages
);

// Delete a conversation (authenticated users)
router.delete('/conversations/:conversationId', 
  authMiddleware, 
  deleteConversation
);

module.exports = router;
