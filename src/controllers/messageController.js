import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

export const getConversations = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const conversations = await Conversation.find({ participants: req.user.id })
      .populate('participants', 'name avatar email')
      .sort({ updatedAt: -1 });

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Found ${conversations.length} conversations`,
    });

    res.status(200).json({
      success: true,
      data: conversations,
      count: conversations.length,
      message: `Found ${conversations.length} conversations`,
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const createConversation = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { participantId } = req.body;

    if (!participantId) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Participant ID is required',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: 'Participant ID is required',
        error: 'MISSING_PARTICIPANT',
      });
    }

    if (participantId === req.user.id) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Cannot start conversation with yourself',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: 'Cannot start conversation with yourself',
        error: 'INVALID_PARTICIPANT',
      });
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user.id, participantId] },
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user.id, participantId],
      });
    }

    await conversation.populate('participants', 'name avatar email');

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 201,
      message: 'Conversation created/retrieved',
    });

    res.status(201).json({
      success: true,
      data: conversation,
      message: 'Conversation created/retrieved',
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { conversationId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Conversation not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
        error: 'CONVERSATION_NOT_FOUND',
      });
    }

    if (!conversation.participants.includes(req.user.id)) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to view messages',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to view messages',
        error: 'UNAUTHORIZED',
      });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const messages = await Message.find({ conversationId })
      .populate('senderId', 'name avatar email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Message.countDocuments({ conversationId });

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 200,
      message: `Found ${messages.length} messages`,
    });

    res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
      message: `Found ${messages.length} messages`,
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    console.log('[REQUEST]', {
      method: req.method,
      url: req.originalUrl,
      body: req.body,
      params: req.params,
      query: req.query,
      user: req.user ? req.user._id : null,
    });

    const { conversationId, text } = req.body;

    if (!conversationId || !text) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Conversation ID and text are required',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(400).json({
        success: false,
        message: 'Conversation ID and text are required',
        error: 'MISSING_FIELDS',
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Conversation not found',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(404).json({
        success: false,
        message: 'Conversation not found',
        error: 'CONVERSATION_NOT_FOUND',
      });
    }

    if (!conversation.participants.includes(req.user.id)) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'Unauthorized to send message',
        body: req.body,
        params: req.params,
        user: req.user ? req.user._id : null,
      });
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to send message',
        error: 'UNAUTHORIZED',
      });
    }

    const message = await Message.create({
      conversationId,
      senderId: req.user.id,
      text,
    });

    conversation.lastMessage = text;
    conversation.lastMessageTime = new Date();
    await conversation.save();

    await message.populate('senderId', 'name avatar email');

    console.log('[SUCCESS]', {
      url: req.originalUrl,
      status: 201,
      message: 'Message sent',
    });

    res.status(201).json({
      success: true,
      data: message,
      message: 'Message sent',
    });
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: req.user ? req.user._id : null,
    });
    next(error);
  }
};
