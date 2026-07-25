import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import useSocket from '../../hooks/useSocket';
import { fetchConversationThunk, addMessage, clearMessages, markMessagesReadFromOther } from '../../features/messages/messageSlice';
import Avatar from '../../components/common/Avatar';
import { uploadChatFile } from '../../features/messages/messageAPI';

// Defined outside the component so it isn't recreated on every render
const TickIcon = ({ seen }) => (
  <svg width="16" height="11" viewBox="0 0 16 11" fill="none" className="inline-block flex-shrink-0">
    <path
      d="M1 5.5L4.5 9L10 1.5"
      stroke={seen ? '#4FC3F7' : '#9CA3AF'}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {seen && (
      <path
        d="M5.5 5.5L9 9L14.5 1.5"
        stroke="#4FC3F7"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

const ChatWindow = () => {
  const { userId } = useParams(); // the OTHER person's user ID
  const dispatch = useDispatch();
  const socketRef = useSocket();

  const { user } = useSelector((state) => state.auth);
  const { messages, isLoading } = useSelector((state) => state.messages);

  const [text, setText] = useState('');
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const bottomRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const { fileUrl, fileType } = await uploadChatFile(file);
      socketRef.current?.emit('send_message', {
        receiverId: userId,
        content: '',
        fileUrl,
        fileType,
      });
    } catch (err) {
      console.error('File upload failed:', err);
    }
    e.target.value = '';
  };

  // Figure out who the "other person" is (name + avatar) from the loaded messages
  const otherUser =
    messages.length > 0
      ? messages[0].sender._id === user._id
        ? messages[0].receiver
        : messages[0].sender
      : null;

  // Load message history when opening this chat
  useEffect(() => {
    dispatch(fetchConversationThunk(userId));
    socketRef.current?.emit('mark_as_seen', { otherUserId: userId });
    return () => dispatch(clearMessages());
  }, [dispatch, userId]);

  // Listen for incoming real-time messages + seen updates + typing
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleReceive = (message) => {
      if (message.sender._id === userId || message.receiver === userId || message.sender._id === user._id) {
        dispatch(addMessage(message));

        // If the incoming message was sent TO me by the person I'm currently chatting with, tell the server I've seen it
        if (message.sender._id === userId) {
          socketRef.current?.emit('mark_as_seen', { otherUserId: userId });
        }
      }
    };

    const handleMessagesSeen = ({ by }) => {
      if (by === userId) {
        dispatch(markMessagesReadFromOther());
      }
    };

    const handleTyping = ({ senderId }) => {
      if (senderId === userId) setIsOtherTyping(true);
    };
    const handleStopTyping = ({ senderId }) => {
      if (senderId === userId) setIsOtherTyping(false);
    };

    socket.on('receive_message', handleReceive);
    socket.on('messages_seen', handleMessagesSeen);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);
    socket.on('message_error', (err) => console.error('Backend rejected message:', err)); // add this

    return () => {
      socket.off('receive_message', handleReceive);
      socket.off('messages_seen', handleMessagesSeen);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
      socket.off('message_error'); // and clean it up here too

    };
  }, [socketRef, userId, user._id, dispatch]);

  // Auto-scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleTypingChange = (e) => {
    setText(e.target.value);
    const socket = socketRef.current;
    if (!socket) return;

    socket.emit('typing', { receiverId: userId });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { receiverId: userId });
    }, 1000);
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    socketRef.current?.emit('send_message', {
      receiverId: userId,
      content: text.trim(),
    });

    setText('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)] bg-white border border-gray-100 rounded-lg shadow-sm">
      {/* Chat header */}
      {otherUser && (
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100">
          <Avatar name={otherUser.name} avatar={otherUser.avatar} />
          <div>
            <p className="font-medium text-[#0B1F3A] text-sm">{otherUser.name}</p>
            {isOtherTyping && <p className="text-xs text-gray-400 italic">typing...</p>}
          </div>
        </div>
      )}

      {/* Message list */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {isLoading && <p className="text-gray-400 text-sm">Loading messages...</p>}

        {messages.map((msg) => {
          const isMine = msg.sender._id === user._id || msg.sender === user._id;
          return (
            <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className="flex items-end gap-1.5 max-w-xs">
                <div
                  className={`px-4 py-2.5 rounded-lg text-sm ${
                    isMine
                      ? 'bg-[#0B1F3A] text-white rounded-br-none'
                      : 'bg-[#F7F5F0] text-[#0B1F3A] rounded-bl-none'
                  }`}
                >
                  {msg.fileUrl ? (
                    msg.fileType?.startsWith('image/') ? (
                      <a href={msg.fileUrl} target="_blank" rel="noreferrer">
                        <img
                          src={msg.fileUrl}
                          alt="Shared file"
                          className="rounded-md max-w-full"
                        />
                      </a>
                    ) : (
                      
                       <a href={msg.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                      >
                        📎 View File
                      </a>
                    )
                  ) : (
                    msg.content
                  )}
                </div>

                {isMine && <TickIcon seen={msg.isRead} />}
              </div>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="border-t border-gray-100 p-4 flex gap-3">
        <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
        <button
          type="button"
          onClick={() => fileInputRef.current.click()}
          className="border border-gray-300 text-[#0B1F3A] px-3 py-2.5 rounded-md text-sm hover:bg-gray-50 transition"
        >
          📎
        </button>
        <input
          type="text"
          value={text}
          onChange={handleTypingChange}
          placeholder="Type a message..."
          className="flex-1 border border-gray-300 rounded-md px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
        />
        <button type="submit" className="bg-[#0B1F3A] text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-[#132B4D] transition">
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;