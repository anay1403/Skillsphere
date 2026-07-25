import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as freelancerAPI from './freelancerAPI';

const initialState = {
  profile: null,
  publicProfile: null,
  isLoading: false,
  error: null,
};

export const fetchMyProfileThunk = createAsyncThunk(
  'freelancerProfile/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      return await freelancerAPI.fetchMyProfile();
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load profile');
    }
  }
);

export const fetchFreelancerProfileThunk = createAsyncThunk(
  'freelancerProfile/fetchPublic',
  async (userId, { rejectWithValue }) => {
    try {
      return await freelancerAPI.fetchFreelancerProfile(userId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load profile');
    }
  }
);

export const updateProfileThunk = createAsyncThunk(
  'freelancerProfile/update',
  async (data, { rejectWithValue }) => {
    try {
      return await freelancerAPI.updateProfile(data);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update profile');
    }
  }
);

export const addExperienceThunk = createAsyncThunk(
  'freelancerProfile/addExperience',
  async (data, { rejectWithValue }) => {
    try {
      return await freelancerAPI.addExperience(data);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add experience');
    }
  }
);

export const deleteExperienceThunk = createAsyncThunk(
  'freelancerProfile/deleteExperience',
  async (expId, { rejectWithValue }) => {
    try {
      return await freelancerAPI.deleteExperience(expId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete experience');
    }
  }
);

export const addPortfolioItemThunk = createAsyncThunk(
  'freelancerProfile/addPortfolio',
  async (formData, { rejectWithValue }) => {
    try {
      return await freelancerAPI.addPortfolioItem(formData);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add portfolio item');
    }
  }
);

export const deletePortfolioItemThunk = createAsyncThunk(
  'freelancerProfile/deletePortfolio',
  async (itemId, { rejectWithValue }) => {
    try {
      return await freelancerAPI.deletePortfolioItem(itemId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete portfolio item');
    }
  }
);

export const uploadResumeThunk = createAsyncThunk(
  'freelancerProfile/uploadResume',
  async (file, { rejectWithValue }) => {
    try {
      return await freelancerAPI.uploadResume(file);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to upload resume');
    }
  }
);
export const addCertificationThunk = createAsyncThunk(
  'freelancerProfile/addCertification',
  async (data, { rejectWithValue }) => {
    try {
      return await freelancerAPI.addCertification(data);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add certification');
    }
  }
);

export const deleteCertificationThunk = createAsyncThunk(
  'freelancerProfile/deleteCertification',
  async (certId, { rejectWithValue }) => {
    try {
      return await freelancerAPI.deleteCertification(certId);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete certification');
    }
  }
);
export const requestVerificationThunk = createAsyncThunk(
  'freelancerProfile/requestVerification',
  async (formData, { rejectWithValue }) => {
    try {
      return await freelancerAPI.requestVerification(formData);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit verification request');
    }
  }
);
const freelancerSlice = createSlice({
  name: 'freelancerProfile',
  initialState,
  reducers: {
    clearProfileError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyProfileThunk.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchMyProfileThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
      })
      .addCase(fetchMyProfileThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchFreelancerProfileThunk.fulfilled, (state, action) => {
        state.publicProfile = action.payload;
      })
      .addCase(updateProfileThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(addExperienceThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(deleteExperienceThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(addPortfolioItemThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(deletePortfolioItemThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(uploadResumeThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(addCertificationThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(deleteCertificationThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      })
      .addCase(requestVerificationThunk.fulfilled, (state, action) => {
        state.profile = action.payload;
      });
  },
});

export const { clearProfileError } = freelancerSlice.actions;
export default freelancerSlice.reducer;