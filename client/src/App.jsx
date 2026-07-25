import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import ClientOverview from './pages/client/ClientOverview';
import FreelancerOverview from './pages/freelancer/FreelancerOverview';
import AdminOverview from './pages/admin/AdminOverview';
import PostGig from './pages/client/PostGig';
import MyGigs from './pages/client/MyGigs';
import BrowseGigs from './pages/freelancer/BrowseGigs';
import GigDetail from './pages/freelancer/GigDetail';
import MyProposals from './pages/freelancer/MyProposals';
import GigProposals from './pages/client/GigProposals';
import Inbox from './pages/shared/Inbox';
import ChatWindow from './pages/shared/ChatWindow';
import LeaveReview from './pages/shared/LeaveReview';
import UserProfile from './pages/shared/UserProfile';
import EditProfile from './pages/freelancer/EditProfile';
import ManageUsers from './pages/admin/ManageUsers';
import PayFreelancer from './pages/client/PayFreelancer';
import PaymentHistory from './pages/shared/PaymentHistory';
import ProgressTracker from './pages/shared/ProgressTracker';
import FreelancerAnalytics from './pages/freelancer/FreelancerAnalytics';
import VerifyEmail from './pages/auth/VerifyEmail';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import OAuthSuccess from './pages/auth/OAuthSuccess';
import RecommendedFreelancers from './pages/client/RecommendedFreelancers';
import RecommendedGigs from './pages/freelancer/RecommendedGigs';
import VerificationQueue from './pages/admin/VerificationQueue';
import AdminPayments from './pages/admin/AdminPayments';
import MyInvitations from './pages/freelancer/MyInvitations';
const DashboardHome = () => {
  const { user } = useSelector((state) => state.auth);

  if (user.role === 'client') return <ClientOverview />;
  if (user.role === 'freelancer') return <FreelancerOverview />;
  if (user.role === 'admin') return <AdminOverview />;
  return null;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/oauth-success" element={<OAuthSuccess />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
        
      >
        <Route index element={<DashboardHome />} />
        <Route path="review/:gigId" element={<LeaveReview />} />
        <Route
          path="gig/:id"
          element={
            <ProtectedRoute allowedRoles={['freelancer']}>
              <GigDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="analytics"
          element={
            <ProtectedRoute allowedRoles={['freelancer']}>
              <FreelancerAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="proposals"
          element={
            <ProtectedRoute allowedRoles={['freelancer']}>
              <MyProposals />
            </ProtectedRoute>
          }
        />
        <Route
          path="gigs/:gigId/proposals"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <GigProposals />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin-payments"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPayments />
            </ProtectedRoute>
          }
        />
        <Route
          path="verifications"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <VerificationQueue />
            </ProtectedRoute>
          }
        />
        <Route
          path="invitations"
          element={
            <ProtectedRoute allowedRoles={['freelancer']}>
              <MyInvitations />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="recommend-freelancers/:gigId"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <RecommendedFreelancers />
            </ProtectedRoute>
          }
        />
        <Route
          path="recommended-gigs"
          element={
            <ProtectedRoute allowedRoles={['freelancer']}>
              <RecommendedGigs />
            </ProtectedRoute>
          }
        />
        {/* Client-only */}
        <Route
          path="gigs"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <MyGigs />
            </ProtectedRoute>
          }
        />
        <Route
          path="pay/:gigId"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <PayFreelancer />
            </ProtectedRoute>
          }
        />
        <Route path="payments" element={<PaymentHistory />} />
        <Route
          path="post-gig"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <PostGig />
            </ProtectedRoute>
          }
        />

        {/* Freelancer-only */}
        <Route
          path="browse-gigs"
          element={
            <ProtectedRoute allowedRoles={['freelancer']}>
              <BrowseGigs />
            </ProtectedRoute>
          }
        />
        <Route
          path="my-profile"
          element={
            <ProtectedRoute allowedRoles={['freelancer']}>
              <EditProfile />
            </ProtectedRoute>
          }
        />
        {/* Shared (accessible to all authenticated users) */}
        <Route path="messages" element={<Inbox />} />
        <Route path="chat/:userId" element={<ChatWindow />} />
        <Route path="profile/:userId" element={<UserProfile />} />
        <Route path="progress/:gigId" element={<ProgressTracker />} />
      </Route>
      
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;