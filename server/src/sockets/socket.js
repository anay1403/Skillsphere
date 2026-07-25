const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const getConversationId = require('../utils/conversationId');

// Keeps track of which socket belongs to which userId
const onlineUsers = new Map();

const initSocket = (io) => {
  // Authenticate every socket connection using the JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication error'));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);
    onlineUsers.set(socket.userId, socket.id);

    // Join a personal room named after the user's own ID
    // (simplifies sending notifications/messages directly to them)
    socket.join(socket.userId);

    // Listen for a new chat message
    socket.on('send_message', async ({ receiverId, content, gigId, fileUrl, fileType }) => {
      try {
        const conversationId = getConversationId(socket.userId, receiverId);

        const message = await Message.create({
          conversationId,
          sender: socket.userId,
          receiver: receiverId,
          gig: gigId || null,
          content: content || '',
          fileUrl: fileUrl || '',
          fileType: fileType || '',
        });

        const populatedMessage = await message.populate('sender', 'name avatar');

        io.to(receiverId).emit('receive_message', populatedMessage);
        io.to(socket.userId).emit('receive_message', populatedMessage);
      } catch (error) {
        socket.emit('message_error', { message: 'Failed to send message' });
      }
    });
    socket.on('mark_as_seen', async ({ otherUserId }) => {
      try {
        const conversationId = getConversationId(socket.userId, otherUserId);

        await Message.updateMany(
          { conversationId, receiver: socket.userId, isRead: false },
          { isRead: true }
        );

        io.to(otherUserId).emit('messages_seen', { by: socket.userId, conversationId });
      } catch (error) {
        console.error('mark_as_seen error:', error);
      }
    });
    // Typing indicator
    socket.on('typing', ({ receiverId }) => {
      io.to(receiverId).emit('user_typing', { senderId: socket.userId });
    });

    socket.on('stop_typing', ({ receiverId }) => {
      io.to(receiverId).emit('user_stop_typing', { senderId: socket.userId });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}`);
      onlineUsers.delete(socket.userId);
    });
  });
};

module.exports = initSocket;