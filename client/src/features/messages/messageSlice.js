import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as messageAPI from './messageAPI';

const initialState = {
  messages: [],          // messages in the currently open chat
  conversations: [],      // list of conversations (inbox)
  isLoading: false,
  error: null,
};

export const fetchConversationThunk = createAsyncThunk(
  'messages/fetchConversation',
  async (userId, { rejectWithValue }) => {
    try {
      return await messageAPI.fetchConversation(userId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load messages');
    }
  }
);

export const fetchMyConversationsThunk = createAsyncThunk(
  'messages/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      return await messageAPI.fetchMyConversations();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load conversations');
    }
  }
);

const messageSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    clearMessages: (state) => {
      state.messages = [];
    },
    markMessagesReadFromOther: (state) => {
      state.messages = state.messages.map((msg) => ({ ...msg, isRead: true }));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversationThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchConversationThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages = action.payload;
      })
      .addCase(fetchConversationThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchMyConversationsThunk.fulfilled, (state, action) => {
        state.conversations = action.payload;
      });
  },
});

export const { addMessage, clearMessages,markMessagesReadFromOther } = messageSlice.actions;
export default messageSlice.reducer;