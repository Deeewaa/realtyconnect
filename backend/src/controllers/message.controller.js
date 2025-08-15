const { Message, Conversation } = require('../models/message.model');
const User = require('../models/user.model');
const Property = require('../models/property.model');
const { cloudinary } = require('../middleware/upload.middleware');

// Create or get an existing conversation
const getOrCreateConversation = async (senderId, receiverId, propertyId = null) => {
  let conversation = await Conversation.findOne({
    participants: { $all: [senderId, receiverId] },
    ...(propertyId ? { property: propertyId } : {})
  });

  if (!conversation) {
    conversation = new Conversation({
      participants: [senderId, receiverId],
      ...(propertyId ? { property: propertyId } : {})
    });
    await conversation.save();
  }

  return conversation;
};

// Send a message
const sendMessage = async (req, res) => {
  try {
    const { 
      receiverId, 
      content, 
      type = 'text', 
      propertyId 
    } = req.body;

    // Validate receiver exists
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'Receiver not found' });
    }

    // Optional: Validate property for property inquiry
    let relatedProperty = null;
    if (type === 'property_inquiry' && propertyId) {
      relatedProperty = await Property.findById(propertyId);
      if (!relatedProperty) {
        return res.status(404).json({ message: 'Property not found' });
      }
    }

    // Get or create conversation
    const conversation = await getOrCreateConversation(
      req.user._id, 
      receiverId, 
      propertyId
    );

    // Handle attachments
    const attachments = req.files ? 
      req.files.map(file => file.path) : 
      [];

    // Create message
    const newMessage = new Message({
      conversation: conversation._id,
      sender: req.user._id,
      receiver: receiverId,
      content,
      type,
      attachments,
      ...(relatedProperty ? { relatedProperty: propertyId } : {})
    });

    await newMessage.save();

    // Update conversation's last message
    conversation.lastMessage = newMessage._id;
    await conversation.save();

    // Populate message for response
    await newMessage.populate([
      { path: 'sender', select: 'username email' },
      { path: 'receiver', select: 'username email' },
      { path: 'relatedProperty', select: 'title images' }
    ]);

    res.status(201).json(newMessage);
  } catch (error) {
    console.error('Message send error:', error);
    
    // Clean up uploaded attachments if message creation fails
    if (req.files) {
      req.files.forEach(file => {
        cloudinary.uploader.destroy(file.filename);
      });
    }

    res.status(500).json({ message: 'Error sending message', error: error.message });
  }
};

// Get conversations for a user
const getUserConversations = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      propertyId 
    } = req.query;

    const filter = { 
      participants: req.user._id,
      ...(propertyId ? { property: propertyId } : {})
    };

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { updatedAt: -1 },
      populate: [
        { path: 'participants', select: 'username email' },
        { 
          path: 'lastMessage', 
          populate: [
            { path: 'sender', select: 'username email' },
            { path: 'relatedProperty', select: 'title images' }
          ]
        },
        { path: 'property', select: 'title images' }
      ]
    };

    const result = await Conversation.paginate(filter, options);

    res.json({
      conversations: result.docs,
      totalConversations: result.totalDocs,
      currentPage: result.page,
      totalPages: result.totalPages
    });
  } catch (error) {
    console.error('Conversations fetch error:', error);
    res.status(500).json({ message: 'Error fetching conversations', error: error.message });
  }
};

// Get messages in a conversation
const getConversationMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { 
      page = 1, 
      limit = 50 
    } = req.query;

    // Verify conversation exists and user is a participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to view this conversation' });
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: [
        { path: 'sender', select: 'username email' },
        { path: 'receiver', select: 'username email' },
        { path: 'relatedProperty', select: 'title images' }
      ]
    };

    const result = await Message.paginate({ conversation: conversationId }, options);

    // Mark messages as read for the requesting user
    await Message.updateMany(
      { 
        conversation: conversationId, 
        receiver: req.user._id,
        status: { $ne: 'read' }
      }, 
      { 
        status: 'read', 
        readAt: new Date() 
      }
    );

    res.json({
      messages: result.docs,
      totalMessages: result.totalDocs,
      currentPage: result.page,
      totalPages: result.totalPages
    });
  } catch (error) {
    console.error('Conversation messages fetch error:', error);
    res.status(500).json({ message: 'Error fetching conversation messages', error: error.message });
  }
};

// Delete a conversation
const deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    // Verify conversation exists and user is a participant
    const conversation = await Conversation.findById(conversationId);
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to delete this conversation' });
    }

    // Delete all messages in the conversation
    await Message.deleteMany({ conversation: conversationId });

    // Delete the conversation
    await Conversation.findByIdAndDelete(conversationId);

    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    console.error('Conversation delete error:', error);
    res.status(500).json({ message: 'Error deleting conversation', error: error.message });
  }
};

module.exports = {
  sendMessage,
  getUserConversations,
  getConversationMessages,
  deleteConversation
};
