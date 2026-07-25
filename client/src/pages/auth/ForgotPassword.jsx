import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../features/auth/authAPI';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await forgotPassword(email);
      setMessage(res.message);
    } catch (err) {
      setMessage('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F5F0]">
      <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-100 w-full max-w-sm">
        <h2 className="font-heading text-2xl text-[#0B1F3A] mb-2">Forgot Password</h2>
        <p className="text-gray-500 text-sm mb-6">Enter your email to receive a reset link</p>

        {message && (
          <p className="bg-blue-50 text-blue-700 border border-blue-200 p-3 rounded-md mb-5 text-sm">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#0B1F3A] text-white py-3 rounded-md text-sm font-medium hover:bg-[#132B4D] transition disabled:opacity-50"
          >
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          <Link to="/login" className="text-[#0B1F3A] font-semibold hover:text-[#C9A24B] transition">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;