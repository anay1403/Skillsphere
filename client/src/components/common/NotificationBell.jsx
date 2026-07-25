import { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import useSocket from '../../hooks/useSocket';
import {
  fetchNotificationsThunk,
  markAsReadThunk,
  markAllAsReadThunk,
  addNotification,
} from '../../features/notifications/notificationSlice';

const NotificationBell = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const socketRef = useSocket();
  const { notifications } = useSelector((state) => state.notifications);

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    dispatch(fetchNotificationsThunk());
  }, [dispatch]);

  // Listen for real-time notifications
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleNew = (notification) => {
      dispatch(addNotification(notification));
    };

    socket.on('new_notification', handleNew);
    return () => socket.off('new_notification', handleNew);
  }, [socketRef, dispatch]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClick = (notification) => {
    if (!notification.isRead) {
      dispatch(markAsReadThunk(notification._id));
    }
    setOpen(false);
    if (notification.link) navigate(notification.link);
  };

  const handleMarkAllRead = () => {
    dispatch(markAllAsReadThunk());
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="relative w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 transition"
      >
        <span className="text-lg">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-[#C9A24B] text-[#0B1F3A] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-100 z-50 max-h-96 overflow-y-auto">
          <div className="flex justify-between items-center px-4 py-3 border-b border-gray-100">
            <p className="font-medium text-[#0B1F3A] text-sm">Notifications</p>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-xs text-[#0B1F3A] hover:text-[#C9A24B] transition"
              >
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-8">No notifications yet</p>
          )}

          {notifications.map((n) => (
            <button
              key={n._id}
              onClick={() => handleClick(n)}
              className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-[#F7F5F0] transition flex gap-2 items-start ${
                !n.isRead ? 'bg-blue-50/40' : ''
              }`}
            >
              {!n.isRead && <span className="w-1.5 h-1.5 bg-[#C9A24B] rounded-full mt-1.5 flex-shrink-0"></span>}
              <div className={!n.isRead ? '' : 'ml-3.5'}>
                <p className="text-xs text-gray-700">{n.message}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;