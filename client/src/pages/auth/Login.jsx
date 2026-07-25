import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../../features/auth/authSlice';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [resendMsg, setResendMsg] = useState('');
  const [oauthError, setOauthError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');

    if (error === 'no_account') {
      setOauthError('No account found for that Google email. Please register first, then you can sign in with Google.');
    } else if (error === 'oauth_failed') {
      setOauthError('Google sign-in failed. Please try again or use email/password.');
    }
  }, []);
  const handleResend = async () => {
    try {
      const axiosInstance = (await import('../../services/axiosInstance')).default;
      const res = await axiosInstance.post('/auth/resend-verification', { email: formData.email });
      setResendMsg(res.data.message);
    } catch (err) {
      setResendMsg('Failed to resend email');
    }
  };
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login(formData));
    if (login.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F5F0]">
      {/* Left branding panel */}
      <div className="hidden lg:flex w-1/2 bg-[#0B1F3A] flex-col justify-between p-14 text-white">
        <div>
          <h1 className="font-heading text-3xl tracking-wide">SkillSphere</h1>
          <div className="w-16 h-[2px] bg-[#C9A24B] mt-4"></div>
        </div>

        <div>
          <h2 className="font-heading text-4xl leading-tight mb-4">
            Where verified talent meets serious clients.
          </h2>
          <p className="text-[#B8C2D6] text-sm leading-relaxed max-w-md">
            Join a curated freelance ecosystem built on trust, reputation, and
            professional excellence.
          </p>
        </div>

        <p className="text-[#7C8AA5] text-xs">
          &copy; {new Date().getFullYear()} SkillSphere. All rights reserved.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <h2 className="font-heading text-3xl text-[#0B1F3A] mb-2">
            Welcome back
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            Sign in to continue to your dashboard
          </p>
          {oauthError && (
            <p className="bg-amber-50 text-amber-700 border border-amber-200 p-3 rounded-md mb-5 text-sm">
              {oauthError}
            </p>
          )}
          {error && (
            <div className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
              <p>{error}</p>
              {error.includes('verify your email') && (
                <button
                  type="button"
                  onClick={handleResend}
                  className="underline font-medium mt-1"
                >
                  Resend verification email
                </button>
              )}
            </div>
          )}
          {resendMsg && (
            <p className="bg-blue-50 text-blue-700 border border-blue-200 p-3 rounded-md mb-5 text-sm">
              {resendMsg}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
              required
            />

            <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-md mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
              required
            />
            <div className="text-right mb-6 -mt-3">
              <Link to="/forgot-password" className="text-xs text-gray-500 hover:text-[#0B1F3A] transition">
                Forgot password?
              </Link>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0B1F3A] text-white py-3 rounded-md text-sm font-medium tracking-wide hover:bg-[#132B4D] transition disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="text-xs text-gray-400">OR</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          
           <a href="http://localhost:5000/api/auth/google"
            className="w-full flex items-center justify-center gap-2 border border-gray-300 py-3 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84c-.21 1.13-.84 2.09-1.8 2.73v2.27h2.91c1.7-1.57 2.69-3.88 2.69-6.64z"/>
              <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.27c-.81.54-1.84.86-3.05.86-2.35 0-4.34-1.58-5.05-3.71H.96v2.33C2.44 15.98 5.48 18 9 18z"/>
              <path fill="#FBBC05" d="M3.95 10.7c-.18-.54-.28-1.11-.28-1.7s.1-1.16.28-1.7V4.97H.96C.35 6.19 0 7.55 0 9s.35 2.81.96 4.03l2.99-2.33z"/>
              <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0 5.48 0 2.44 2.02.96 4.97l2.99 2.33C4.66 5.16 6.65 3.58 9 3.58z"/>
            </svg>
            Sign in with Google
          </a>
          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#0B1F3A] font-semibold hover:text-[#C9A24B] transition">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;