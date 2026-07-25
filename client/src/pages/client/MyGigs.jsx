import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyGigsThunk, completeGigThunk } from '../../features/gigs/gigSlice'; // if not already imported this way
import { Link, useNavigate } from 'react-router-dom';
import { useRef } from 'react';
import { addAttachment } from '../../features/gigs/gigAPI';
const statusColors = {
  open: 'bg-green-50 text-green-700 border-green-200',
  'in-progress': 'bg-blue-50 text-blue-700 border-blue-200',
  completed: 'bg-gray-100 text-gray-600 border-gray-200',
  cancelled: 'bg-red-50 text-red-600 border-red-200',
};

const MyGigs = () => {
  const dispatch = useDispatch();
  const { myGigs, isLoading } = useSelector((state) => state.gigs);
  const fileInputRefs = useRef({});

  const handleAttachmentUpload = async (gigId, file) => {
    if (!file) return;
    await addAttachment(gigId, file);
    dispatch(fetchMyGigsThunk()); // refresh to show updated attachments
  };
  useEffect(() => {
    dispatch(fetchMyGigsThunk());
  }, [dispatch]);
  const handleComplete = (id) => {
    dispatch(completeGigThunk(id));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">My Gigs</h2>
          <p className="text-gray-500 text-sm">Manage the projects you've posted</p>
        </div>
        <Link
          to="/dashboard/post-gig"
          className="bg-[#0B1F3A] text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-[#132B4D] transition"
        >
          + Post New Gig
        </Link>
      </div>

      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}

      {!isLoading && myGigs.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">You haven't posted any gigs yet.</p>
        </div>
      )}

      
      <div className="grid gap-4">
        {myGigs.map((gig) => (
          <div key={gig._id} className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
            <Link to={`/dashboard/gigs/${gig._id}/proposals`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-heading text-lg text-[#0B1F3A]">{gig.title}</h3>
                <span className={`text-xs px-2.5 py-1 rounded-full border ${statusColors[gig.status]}`}>
                  {gig.status}
                </span>
              </div>
              <p className="text-gray-500 text-sm mb-3 line-clamp-2">{gig.description}</p>
              <div className="flex gap-4 text-xs text-gray-400 mb-3">
                <span>₹{gig.budgetMin} - ₹{gig.budgetMax}</span>
                <span>{gig.location}</span>
                <span>{gig.category}</span>
              </div>
            </Link>
            <div className="flex items-center gap-3 mt-3">
              <input
                type="file"
                ref={(el) => (fileInputRefs.current[gig._id] = el)}
                onChange={(e) => handleAttachmentUpload(gig._id, e.target.files[0])}
                className="hidden"
              />
              <button
                onClick={() => fileInputRefs.current[gig._id]?.click()}
                className="text-xs border border-gray-300 text-[#0B1F3A] px-3 py-1.5 rounded-md font-medium hover:bg-gray-50 transition"
              >
                Attach Document
              </button>
              {gig.attachments?.length > 0 && (
                <span className="text-xs text-gray-400">{gig.attachments.length} file(s) attached</span>
              )}
            </div>
            {gig.status === 'open' && (
              <Link
                to={`/dashboard/recommend-freelancers/${gig._id}`}
                className="text-xs border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition inline-block"
              >
                View AI Recommendations
              </Link>
            )}
            {gig.status === 'in-progress' && (
              <button
                onClick={() => handleComplete(gig._id)}
                className="text-xs bg-[#0B1F3A] text-white px-4 py-2 rounded-md font-medium hover:bg-[#132B4D] transition"
              >
                Mark as Completed
              </button>
            )}
            {gig.status === 'in-progress' && (
              <Link
                to={`/dashboard/pay/${gig._id}`}
                className="text-xs border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition inline-block ml-2"
              >
                Pay Freelancer
              </Link>
            )}
            {gig.status === 'in-progress' && (
              <Link
                to={`/dashboard/progress/${gig._id}`}
                className="text-xs border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition inline-block ml-2"
              >
                Track Progress
              </Link>
            )}
            {gig.status === 'completed' && (
              <Link
                to={`/dashboard/review/${gig._id}`}
                className="text-xs border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition inline-block"
              >
                Leave a Review
              </Link>
            )}
          </div>
        ))}
      </div>

    </div>
  );
};

export default MyGigs;