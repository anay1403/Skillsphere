import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { resetPassword } from '../../features/auth/authAPI';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await resetPassword(token, password);
      setMessage('Password reset! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F5F0]">
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100 w-full max-w-sm">
        <h2 className="font-heading text-2xl text-[#0B1F3A] mb-2">Reset Password</h2>
        <p className="text-gray-500 text-sm mb-6">Enter your new password</p>

        {message && (
          <p className="bg-blue-50 text-blue-700 border border-blue-200 p-3 rounded-md mb-5 text-sm">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
            className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
            minLength={6}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#0B1F3A] text-white py-3 rounded-md text-sm font-medium hover:bg-[#132B4D] transition disabled:opacity-50"
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;