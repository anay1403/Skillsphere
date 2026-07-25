import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as adminAPI from './adminAPI';

const initialState = {
  users: [],
  analytics: null,
  isLoading: false,
  error: null,
};

export const fetchAllUsersThunk = createAsyncThunk(
  'admin/fetchUsers',
  async (_, { rejectWithValue }) => {
    try {
      return await adminAPI.fetchAllUsers();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch users');
    }
  }
);

export const toggleSuspendUserThunk = createAsyncThunk(
  'admin/toggleSuspend',
  async (id, { rejectWithValue }) => {
    try {
      return await adminAPI.toggleSuspendUser(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update user');
    }
  }
);

export const fetchAnalyticsThunk = createAsyncThunk(
  'admin/fetchAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      return await adminAPI.fetchAnalytics();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch analytics');
    }
  }
);
export const verifyFreelancerThunk = createAsyncThunk(
  'admin/verifyFreelancer',
  async (userId, { rejectWithValue }) => {
    try {
      return await adminAPI.toggleVerifyFreelancer(userId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update verification');
    }
  }
);
export const fetchAllPaymentsThunk = createAsyncThunk(
  'admin/fetchAllPayments',
  async (_, { rejectWithValue }) => {
    try {
      return await adminAPI.getAllPayments();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load payments');
    }
  }
);
const adminSlice = createSlice({
  name: 'admin',
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllUsersThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAllUsersThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.users = action.payload;
      })
      .addCase(fetchAllUsersThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(toggleSuspendUserThunk.fulfilled, (state, action) => {
        state.users = state.users.map((u) => (u._id === action.payload._id ? action.payload : u));
      })
      .addCase(verifyFreelancerThunk.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchAnalyticsThunk.fulfilled, (state, action) => {
        state.analytics = action.payload;
      })
      .addCase(verifyFreelancerThunk.fulfilled, (state, action) => {
        const { userId, isVerified, verificationStatus } = action.payload;
        const user = state.users.find((u) => u._id === userId);
        if (user) {
          user.isVerified = isVerified;
          user.verificationStatus = verificationStatus;
        }
      })
      .addCase(fetchAllPaymentsThunk.pending, (state) => {
        state.isPaymentsLoading = true;
      })
      .addCase(fetchAllPaymentsThunk.fulfilled, (state, action) => {
        state.isPaymentsLoading = false;
        state.payments = action.payload;
      })
      .addCase(fetchAllPaymentsThunk.rejected, (state, action) => {
        state.isPaymentsLoading = false;
        state.error = action.payload;
      });
  },
});

export default adminSlice.reducer;