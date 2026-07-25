const Message = require('../models/Message');
const getConversationId = require('../utils/conversationId');

// @desc   Get message history between logged-in user and another user
// @route  GET /api/messages/:userId
const getConversation = async (req, res) => {
  try {
    const conversationId = getConversationId(req.user._id, req.params.userId);

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar');

    await Message.updateMany(
      { conversationId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    const io = req.app.get('io');
    if (io) {
      io.to(req.params.userId).emit('messages_seen', { by: req.user._id, conversationId });
    }

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Get list of all conversations for logged-in user (for a sidebar/inbox list)
// @route  GET /api/messages
const getMyConversations = async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }],
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar');

    // Group by conversationId, keep only the latest message per conversation
    const seen = new Map();
    for (const msg of messages) {
      if (!seen.has(msg.conversationId)) {
        seen.set(msg.conversationId, msg);
      }
    }

    res.json(Array.from(seen.values()));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Upload a file to be sent in chat (returns URL to attach to a socket message)
// @route  POST /api/messages/upload
const uploadChatFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    res.json({ fileUrl: req.file.path, fileType: req.file.mimetype });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports = { getConversation, getMyConversations, uploadChatFile  };