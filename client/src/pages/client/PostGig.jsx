import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createGigThunk } from '../../features/gigs/gigSlice';

const PostGig = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    skillsRequired: '',
    budgetMin: '',
    budgetMax: '',
    location: 'Remote',
  });

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error } = useSelector((state) => state.gigs);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      skillsRequired: formData.skillsRequired.split(',').map((s) => s.trim()),
      budgetMin: Number(formData.budgetMin),
      budgetMax: Number(formData.budgetMax),
    };

    const result = await dispatch(createGigThunk(payload));
    if (createGigThunk.fulfilled.match(result)) {
      navigate('/dashboard/gigs');
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Post a New Gig</h2>
      <p className="text-gray-500 text-sm mb-8">Describe the work you need done</p>

      {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
          Gig Title
        </label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="e.g. Build a React Landing Page"
          className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          required
        />

        <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={4}
          placeholder="Describe the project requirements..."
          className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          required
        />

        <div className="grid grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
              Category
            </label>
            <input
              type="text"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="e.g. Web Development"
              className="w-full border border-gray-300 p-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
              Location
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            />
          </div>
        </div>

        <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
          Skills Required (comma-separated)
        </label>
        <input
          type="text"
          name="skillsRequired"
          value={formData.skillsRequired}
          onChange={handleChange}
          placeholder="React, Tailwind CSS, Node.js"
          className="w-full border border-gray-300 p-3 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
        />

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
              Budget Min (₹)
            </label>
            <input
              type="number"
              name="budgetMin"
              value={formData.budgetMin}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5 tracking-wide uppercase">
              Budget Max (₹)
            </label>
            <input
              type="number"
              name="budgetMax"
              value={formData.budgetMax}
              onChange={handleChange}
              className="w-full border border-gray-300 p-3 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#0B1F3A] text-white py-3 rounded-md text-sm font-medium tracking-wide hover:bg-[#132B4D] transition disabled:opacity-50"
        >
          {isLoading ? 'Posting...' : 'Post Gig'}
        </button>
      </form>
    </div>
  );
};

export default PostGig;