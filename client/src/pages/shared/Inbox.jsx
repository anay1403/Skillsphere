import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchMyConversationsThunk } from '../../features/messages/messageSlice';
import Avatar from '../../components/common/Avatar';

const Inbox = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { conversations, isLoading } = useSelector((state) => state.messages);

  useEffect(() => {
    dispatch(fetchMyConversationsThunk());
  }, [dispatch]);

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Messages</h2>
      <p className="text-gray-500 text-sm mb-8">Your conversations</p>

      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}

      {!isLoading && conversations.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">No conversations yet.</p>
        </div>
      )}

      <div className="grid gap-3">
        {conversations
          .filter((conv) => conv.sender && conv.receiver)
          .map((conv) => {
            const otherUser = conv.sender._id === user._id ? conv.receiver : conv.sender;
            return (
              <Link
                key={conv._id}
                to={`/dashboard/chat/${otherUser._id}`}
                className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm hover:shadow-md transition flex items-center gap-3"
              >
                <Avatar name={otherUser.name} avatar={otherUser.avatar} />
                <div className="flex-1">
                  <h3 className="font-medium text-[#0B1F3A] text-sm">{otherUser.name}</h3>
                  <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{conv.content}</p>
                </div>
                {!conv.isRead && conv.receiver._id === user._id && (
                  <span className="w-2 h-2 bg-[#C9A24B] rounded-full flex-shrink-0"></span>
                )}
              </Link>
            );
          })}
      </div>
    </div>
  );
};

export default Inbox;