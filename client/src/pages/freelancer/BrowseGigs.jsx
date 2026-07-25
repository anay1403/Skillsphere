import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { fetchGigsThunk } from '../../features/gigs/gigSlice';

const BrowseGigs = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { gigs, isLoading } = useSelector((state) => state.gigs);

  const [filters, setFilters] = useState({
    search: '',
    category: '',
    location: '',
    minBudget: '',
    maxBudget: '',
  });

  useEffect(() => {
    dispatch(fetchGigsThunk({}));
  }, [dispatch]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v !== '')
    );
    dispatch(fetchGigsThunk(cleanFilters));
  };

  const handleClear = () => {
    setFilters({ search: '', category: '', location: '', minBudget: '', maxBudget: '' });
    dispatch(fetchGigsThunk({}));
  };

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Browse Gigs</h2>
      <p className="text-gray-500 text-sm mb-6">Find your next opportunity</p>

      {/* Filter bar */}
      <form onSubmit={handleSearch} className="bg-white border border-gray-100 rounded-lg p-5 shadow-sm mb-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Search title..."
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition col-span-2 md:col-span-1"
          />
          <input
            type="text"
            name="category"
            value={filters.category}
            onChange={handleChange}
            placeholder="Category"
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
          <input
            type="text"
            name="location"
            value={filters.location}
            onChange={handleChange}
            placeholder="Location"
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
          <input
            type="number"
            name="minBudget"
            value={filters.minBudget}
            onChange={handleChange}
            placeholder="Min ₹"
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
          <input
            type="number"
            name="maxBudget"
            value={filters.maxBudget}
            onChange={handleChange}
            placeholder="Max ₹"
            className="border border-gray-300 p-2.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-[#0B1F3A] text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-[#132B4D] transition"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="border border-gray-300 text-gray-600 px-5 py-2 rounded-md text-sm font-medium hover:bg-gray-50 transition"
          >
            Clear Filters
          </button>
        </div>
      </form>

      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}

      {!isLoading && gigs.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">No gigs match your filters.</p>
        </div>
      )}

      <div className="grid gap-4">
        {gigs.map((gig) => (
          <div
            key={gig._id}
            onClick={() => navigate(`/dashboard/gig/${gig._id}`)}
            className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm hover:shadow-md transition cursor-pointer"
          >
            <h3 className="font-heading text-lg text-[#0B1F3A] mb-1">{gig.title}</h3>
            <p className="text-gray-500 text-sm mb-3 line-clamp-2">{gig.description}</p>

            <div className="flex flex-wrap gap-2 mb-3">
              {gig.skillsRequired?.map((skill) => (
                <span key={skill} className="text-xs bg-[#F7F5F0] text-[#0B1F3A] px-2.5 py-1 rounded-full border border-gray-200">
                  {skill}
                </span>
              ))}
            </div>

            <div className="flex justify-between items-center text-xs text-gray-400">
              <span>₹{gig.budgetMin} - ₹{gig.budgetMax} · {gig.location}</span>

              {/* Separate clickable area — stopPropagation prevents it from also triggering the card's navigate */}
              <Link
                to={`/dashboard/profile/${gig.client?._id}`}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2 hover:text-[#0B1F3A] transition"
              >
                <div className="w-5 h-5 rounded-full bg-[#F7F5F0] border border-gray-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                  {gig.client?.avatar ? (
                    <img src={gig.client.avatar} alt={gig.client.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[#0B1F3A] text-[10px] font-heading">
                      {gig.client?.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <span>{gig.client?.name}</span>
                <span className="text-[#C9A24B]">
                  ★ {gig.client?.reputationScore > 0 ? gig.client.reputationScore : 'New'}
                </span>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrowseGigs;