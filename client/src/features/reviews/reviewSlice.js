import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as reviewAPI from './reviewAPI';

const initialState = {
  reviews: [],
  isLoading: false,
  error: null,
  successMessage: null,
};

export const submitReviewThunk = createAsyncThunk(
  'reviews/submit',
  async ({ gigId, reviewData }, { rejectWithValue }) => {
    try {
      return await reviewAPI.submitReview(gigId, reviewData);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit review');
    }
  }
);

export const fetchReviewsForUserThunk = createAsyncThunk(
  'reviews/fetchForUser',
  async (userId, { rejectWithValue }) => {
    try {
      return await reviewAPI.fetchReviewsForUser(userId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch reviews');
    }
  }
);

const reviewSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    clearReviewMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitReviewThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(submitReviewThunk.fulfilled, (state) => {
        state.isLoading = false;
        state.successMessage = 'Review submitted successfully!';
      })
      .addCase(submitReviewThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchReviewsForUserThunk.fulfilled, (state, action) => {
        state.reviews = action.payload;
      });
  },
});

export const { clearReviewMessages } = reviewSlice.actions;
export default reviewSlice.reducer;