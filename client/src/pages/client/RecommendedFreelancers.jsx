import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchRecommendedFreelancers } from '../../features/ai/aiAPI';
import { inviteFreelancer } from '../../features/gigs/gigAPI';
const RecommendedFreelancers = () => {
  const { gigId } = useParams();
  const [freelancers, setFreelancers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [invitedIds, setInvitedIds] = useState([]);

  const handleInvite = async (freelancerId) => {
    try {
      await inviteFreelancer(gigId, freelancerId);
      setInvitedIds([...invitedIds, freelancerId]);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to invite');
    }
  };
  useEffect(() => {
    fetchRecommendedFreelancers(gigId)
      .then(setFreelancers)
      .catch(() => setError('Failed to load recommendations. The AI model may be warming up — try refreshing in a few seconds.'))
      .finally(() => setIsLoading(false));
  }, [gigId]);

  return (
    <div className="max-w-2xl">
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">AI Recommended Freelancers</h2>
      <p className="text-gray-500 text-sm mb-8">Ranked by skill match and reputation for this gig</p>

      {isLoading && <p className="text-gray-500 text-sm">Analyzing skill matches...</p>}

      {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
          {error}
        </p>
      )}

      {!isLoading && !error && freelancers.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">No freelancer profiles with skills found yet.</p>
        </div>
      )}

      <div className="grid gap-4">
        {freelancers.map((item, index) => (
          <div key={item.freelancer._id} className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-heading text-[#C9A24B] w-6">#{index + 1}</span>
                <div className="w-10 h-10 rounded-full bg-[#F7F5F0] border border-gray-200 overflow-hidden flex items-center justify-center flex-shrink-0">
                  {item.freelancer.avatar ? (
                    <img src={item.freelancer.avatar} alt={item.freelancer.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-[#0B1F3A] font-heading text-sm">
                      {item.freelancer.name?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <Link
                    to={`/dashboard/profile/${item.freelancer._id}`}
                    className="font-medium text-[#0B1F3A] text-sm hover:text-[#C9A24B] transition"
                  >
                    {item.freelancer.name}
                    {item.isVerified && <span className="ml-1 text-[#C9A24B]">✓</span>}
                  </Link>
                  <p className="text-gray-400 text-xs">
                    ★ {item.freelancer.reputationScore || 'N/A'} ({item.freelancer.totalReviews || 0} reviews)
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-heading text-xl text-[#0B1F3A]">{item.finalScore}%</p>
                <p className="text-gray-400 text-[10px] uppercase tracking-wide">Match Score</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              {item.skills?.map((skill, i) => (
                <span key={i} className="text-xs bg-[#F7F5F0] text-[#0B1F3A] px-2.5 py-1 rounded-full border border-gray-200">
                  {skill.name} · {skill.proficiency}
                </span>
              ))}
            </div>
            
            <div className="flex justify-between items-center text-xs text-gray-400">
              <span>Hourly rate: ₹{item.hourlyRate || 'Not set'}</span>
              <span>Skill match: {item.skillMatchScore}%</span>
            </div>
            <button
              onClick={() => handleInvite(item.freelancer._id)}
              disabled={invitedIds.includes(item.freelancer._id)}
              className="mt-3 text-xs bg-[#0B1F3A] text-white px-4 py-2 rounded-md font-medium hover:bg-[#132B4D] transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {invitedIds.includes(item.freelancer._id) ? 'Invited ✓' : 'Invite to Gig'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendedFreelancers;