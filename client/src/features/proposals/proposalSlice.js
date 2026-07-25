import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as proposalAPI from './proposalAPI';

const initialState = {
  gigProposals: [],   // proposals for a specific gig (client view)
  myProposals: [],    // proposals submitted by logged-in freelancer
  isLoading: false,
  error: null,
  successMessage: null,
};

export const submitProposalThunk = createAsyncThunk(
  'proposals/submit',
  async ({ gigId, proposalData }, { rejectWithValue }) => {
    try {
      return await proposalAPI.submitProposal(gigId, proposalData);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit proposal');
    }
  }
);

export const fetchProposalsForGigThunk = createAsyncThunk(
  'proposals/fetchForGig',
  async (gigId, { rejectWithValue }) => {
    try {
      return await proposalAPI.fetchProposalsForGig(gigId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch proposals');
    }
  }
);

export const fetchMyProposalsThunk = createAsyncThunk(
  'proposals/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      return await proposalAPI.fetchMyProposals();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch your proposals');
    }
  }
);

export const acceptProposalThunk = createAsyncThunk(
  'proposals/accept',
  async (id, { rejectWithValue }) => {
    try {
      return await proposalAPI.acceptProposal(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to accept proposal');
    }
  }
);

export const rejectProposalThunk = createAsyncThunk(
  'proposals/reject',
  async (id, { rejectWithValue }) => {
    try {
      return await proposalAPI.rejectProposal(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject proposal');
    }
  }
);
export const negotiateProposalThunk = createAsyncThunk(
  'proposals/negotiate',
  async ({ id, counterOffer }, { rejectWithValue }) => {
    try {
      return await proposalAPI.negotiateProposal(id, counterOffer);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to negotiate');
    }
  }
);
export const acceptCounterOfferThunk = createAsyncThunk(
  'proposals/acceptCounter',
  async (id, { rejectWithValue }) => {
    try {
      return await proposalAPI.acceptCounterOffer(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to accept counter-offer');
    }
  }
);

export const rejectNegotiationThunk = createAsyncThunk(
  'proposals/rejectNegotiation',
  async (id, { rejectWithValue }) => {
    try {
      return await proposalAPI.rejectNegotiation(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject negotiation');
    }
  }
);

export const freelancerCounterThunk = createAsyncThunk(
  'proposals/freelancerCounter',
  async ({ id, newBid }, { rejectWithValue }) => {
    try {
      return await proposalAPI.freelancerCounter(id, newBid);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to send counter');
    }
  }
);
const proposalSlice = createSlice({
  name: 'proposals',
  initialState,
  reducers: {
    clearProposalMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // submit
      .addCase(submitProposalThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(submitProposalThunk.fulfilled, (state) => {
        state.isLoading = false;
        state.successMessage = 'Proposal submitted successfully!';
      })
      .addCase(submitProposalThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // fetch for gig
      .addCase(fetchProposalsForGigThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchProposalsForGigThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.gigProposals = action.payload;
      })
      .addCase(fetchProposalsForGigThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // fetch mine
      .addCase(fetchMyProposalsThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMyProposalsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myProposals = action.payload;
      })
      .addCase(fetchMyProposalsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // accept
      .addCase(acceptProposalThunk.fulfilled, (state, action) => {
        state.gigProposals = state.gigProposals.map((p) =>
          p._id === action.payload._id ? action.payload : p
        );
      })
      // reject
      .addCase(rejectProposalThunk.fulfilled, (state, action) => {
        state.gigProposals = state.gigProposals.map((p) =>
          p._id === action.payload._id ? action.payload : p
        );
      })
      .addCase(negotiateProposalThunk.fulfilled, (state, action) => {
        state.gigProposals = state.gigProposals.map((p) =>
          p._id === action.payload._id ? action.payload : p
        );
      })
      .addCase(acceptCounterOfferThunk.fulfilled, (state, action) => {
        state.myProposals = state.myProposals.map((p) => (p._id === action.payload._id ? action.payload : p));
      })
      .addCase(rejectNegotiationThunk.fulfilled, (state, action) => {
        state.myProposals = state.myProposals.map((p) => (p._id === action.payload._id ? action.payload : p));
      })
      .addCase(freelancerCounterThunk.fulfilled, (state, action) => {
        state.myProposals = state.myProposals.map((p) => (p._id === action.payload._id ? action.payload : p));
      });
  },
});

export const { clearProposalMessages } = proposalSlice.actions;
export default proposalSlice.reducer;