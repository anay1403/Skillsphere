import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as notificationAPI from './notificationAPI';

const initialState = {
  notifications: [],
  isLoading: false,
};

export const fetchNotificationsThunk = createAsyncThunk(
  'notifications/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await notificationAPI.fetchNotifications();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load notifications');
    }
  }
);

export const markAsReadThunk = createAsyncThunk(
  'notifications/markRead',
  async (id) => {
    await notificationAPI.markAsRead(id);
    return id;
  }
);

export const markAllAsReadThunk = createAsyncThunk(
  'notifications/markAllRead',
  async () => {
    await notificationAPI.markAllAsRead();
  }
);

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotificationsThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchNotificationsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload;
      })
      .addCase(markAsReadThunk.fulfilled, (state, action) => {
        const n = state.notifications.find((n) => n._id === action.payload);
        if (n) n.isRead = true;
      })
      .addCase(markAllAsReadThunk.fulfilled, (state) => {
        state.notifications.forEach((n) => (n.isRead = true));
      });
  },
});

export const { addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;