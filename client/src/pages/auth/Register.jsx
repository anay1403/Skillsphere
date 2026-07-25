import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../../features/auth/authSlice';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'client',
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(register(formData));
    if (register.fulfilled.match(result)) {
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
            Build your reputation. Grow your career.
          </h2>
          <p className="text-[#B8C2D6] text-sm leading-relaxed max-w-md">
            Create your profile, get matched by our AI engine, and start
            working with clients who value quality.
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
            Create your account
          </h2>
          <p className="text-gray-500 text-sm mb-8">
            Join SkillSphere as a client or freelancer
          </p>

          {error && (
            <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
              required
            />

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
              className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
              required
            />

            <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
              I am joining as
            </label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-md mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition bg-white"
            >
              <option value="client">Client — I want to hire</option>
              <option value="freelancer">Freelancer — I want to work</option>
            </select>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0B1F3A] text-white py-3 rounded-md text-sm font-medium tracking-wide hover:bg-[#132B4D] transition disabled:opacity-50"
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-[#0B1F3A] font-semibold hover:text-[#C9A24B] transition">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;