import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as gigAPI from './gigAPI';

const initialState = {
  gigs: [],
  myGigs: [],
  selectedGig: null,
  isLoading: false,
  error: null,
};

export const createGigThunk = createAsyncThunk(
  'gigs/create',
  async (gigData, { rejectWithValue }) => {
    try {
      return await gigAPI.createGig(gigData);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create gig');
    }
  }
);

export const fetchGigsThunk = createAsyncThunk(
  'gigs/fetchAll',
  async (filters, { rejectWithValue }) => {
    try {
      return await gigAPI.fetchGigs(filters);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch gigs');
    }
  }
);

export const fetchGigByIdThunk = createAsyncThunk(
  'gigs/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      return await gigAPI.fetchGigById(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch gig');
    }
  }
);

export const fetchMyGigsThunk = createAsyncThunk(
  'gigs/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      return await gigAPI.fetchMyGigs();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch your gigs');
    }
  }
);

const gigSlice = createSlice({
  name: 'gigs',
  initialState,
  reducers: {
    clearSelectedGig: (state) => {
      state.selectedGig = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // create
      .addCase(createGigThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createGigThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myGigs.unshift(action.payload);
      })
      .addCase(createGigThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // fetch all
      .addCase(fetchGigsThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchGigsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.gigs = action.payload;
      })
      .addCase(fetchGigsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // fetch one
      .addCase(fetchGigByIdThunk.fulfilled, (state, action) => {
        state.selectedGig = action.payload;
      })
      // fetch mine
      .addCase(fetchMyGigsThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMyGigsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myGigs = action.payload;
      })
      
      .addCase(fetchMyGigsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(completeGigThunk.fulfilled, (state, action) => {
        state.myGigs = state.myGigs.map((g) =>
          g._id === action.payload._id ? action.payload : g
        );
      });
  },
});
export const completeGigThunk = createAsyncThunk(
  'gigs/complete',
  async (id, { rejectWithValue }) => {
    try {
      return await gigAPI.completeGig(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to complete gig');
    }
  }
);
export const { clearSelectedGig } = gigSlice.actions;
export default gigSlice.reducer;