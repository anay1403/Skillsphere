import { useEffect, useState } from 'react';
import { useParams, useNavigate , Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGigByIdThunk } from '../../features/gigs/gigSlice';
import { submitProposalThunk, clearProposalMessages } from '../../features/proposals/proposalSlice';

const GigDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedGig } = useSelector((state) => state.gigs);
  const { isLoading, error, successMessage } = useSelector((state) => state.proposals);

  const [formData, setFormData] = useState({
    coverLetter: '',
    bidAmount: '',
    estimatedDays: '',
  });

  useEffect(() => {
    dispatch(fetchGigByIdThunk(id));
    dispatch(clearProposalMessages());
  }, [dispatch, id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      coverLetter: formData.coverLetter,
      bidAmount: Number(formData.bidAmount),
      estimatedDays: Number(formData.estimatedDays),
    };
    const result = await dispatch(submitProposalThunk({ gigId: id, proposalData: payload }));
    if (submitProposalThunk.fulfilled.match(result)) {
      setTimeout(() => navigate('/dashboard/proposals'), 1200);
    }
  };

  if (!selectedGig) return <p className="text-gray-500 text-sm">Loading...</p>;

  return (
    <div className="grid grid-cols-3 gap-8">
      {/* Gig details */}
      <div className="col-span-2 bg-white border border-gray-100 rounded-lg p-8 shadow-sm">
        <h2 className="font-heading text-2xl text-[#0B1F3A] mb-2">{selectedGig.title}</h2>
        <p className="text-gray-500 text-sm mb-6">Posted by {selectedGig.client?.name}</p>
        <Link
          to={`/dashboard/chat/${selectedGig.client?._id}`}
          className="text-xs text-[#0B1F3A] font-medium hover:text-[#C9A24B] transition underline"
        >
          Message client
        </Link>
        <p className="text-gray-700 text-sm leading-relaxed mb-6">{selectedGig.description}</p>

        <div className="flex flex-wrap gap-2 mb-6">
          {selectedGig.skillsRequired?.map((skill) => (
            <span key={skill} className="text-xs bg-[#F7F5F0] text-[#0B1F3A] px-2.5 py-1 rounded-full border border-gray-200">
              {skill}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Budget</p>
            <p className="text-[#0B1F3A] font-medium">₹{selectedGig.budgetMin} - ₹{selectedGig.budgetMax}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Location</p>
            <p className="text-[#0B1F3A] font-medium">{selectedGig.location}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Category</p>
            <p className="text-[#0B1F3A] font-medium">{selectedGig.category}</p>
          </div>
          {selectedGig.attachments?.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-gray-400 text-xs uppercase tracking-wide mb-2">Attachments</p>
            <div className="space-y-1">
              {selectedGig.attachments.map((url, i) => (
                
                <a  key={i}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-sm text-[#0B1F3A] underline hover:text-[#C9A24B] transition"
                >
                  Document {i + 1}
                </a>
              ))}
            </div>
          </div>
        )}
        </div>
      </div>
      
      {/* Proposal form */}
      <div className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm h-fit">
        <h3 className="font-heading text-lg text-[#0B1F3A] mb-4">Submit a Proposal</h3>

        {error && (
          <p className="bg-red-50 text-red-600 border border-red-200 p-2.5 rounded-md mb-4 text-xs">
            {error}
          </p>
        )}
        {successMessage && (
          <p className="bg-green-50 text-green-700 border border-green-200 p-2.5 rounded-md mb-4 text-xs">
            {successMessage}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">
            Cover Letter
          </label>
          <textarea
            name="coverLetter"
            value={formData.coverLetter}
            onChange={handleChange}
            rows={4}
            className="w-full border border-gray-300 p-2.5 rounded-md mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />

          <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">
            Bid Amount (₹)
          </label>
          <input
            type="number"
            name="bidAmount"
            value={formData.bidAmount}
            onChange={handleChange}
            className="w-full border border-gray-300 p-2.5 rounded-md mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />

          <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">
            Estimated Days
          </label>
          <input
            type="number"
            name="estimatedDays"
            value={formData.estimatedDays}
            onChange={handleChange}
            className="w-full border border-gray-300 p-2.5 rounded-md mb-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
            required
          />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#0B1F3A] text-white py-2.5 rounded-md text-sm font-medium hover:bg-[#132B4D] transition disabled:opacity-50"
          >
            {isLoading ? 'Submitting...' : 'Submit Proposal'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default GigDetail;