import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import gigReducer from '../features/gigs/gigSlice';
import proposalReducer from '../features/proposals/proposalSlice';
import messageReducer from '../features/messages/messageSlice';
import reviewReducer from '../features/reviews/reviewSlice';
import freelancerReducer from '../features/freelancerProfile/freelancerSlice';
import notificationReducer from '../features/notifications/notificationSlice';
import adminReducer from '../features/admin/adminSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    gigs: gigReducer,
    proposals: proposalReducer,
    messages: messageReducer,
    reviews: reviewReducer,
    freelancerProfile: freelancerReducer,
    notifications: notificationReducer,
    admin: adminReducer,
  },
});