import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchRecommendedGigs } from '../../features/ai/aiAPI';

const RecommendedGigs = () => {
  const [gigs, setGigs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRecommendedGigs()
      .then(setGigs)
      .catch(() => setError('Failed to load recommendations. The AI model may be warming up — try refreshing in a few seconds.'))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Recommended For You</h2>
      <p className="text-gray-500 text-sm mb-8">Gigs matched to your skills by our AI engine</p>

      {isLoading && <p className="text-gray-500 text-sm">Finding your best matches...</p>}

      {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
          {error}
        </p>
      )}

      {!isLoading && !error && gigs.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">
            No matches yet. Add skills to your profile to get personalized recommendations.
          </p>
        </div>
      )}

      <div className="grid gap-4">
        {gigs.map(({ gig, skillMatchScore }) => (
          <Link
            to={`/dashboard/gig/${gig._id}`}
            key={gig._id}
            className="block bg-white border border-gray-100 rounded-lg p-6 shadow-sm hover:shadow-md transition"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-heading text-lg text-[#0B1F3A]">{gig.title}</h3>
              <span className="text-xs bg-[#0B1F3A] text-white px-2.5 py-1 rounded-full flex-shrink-0">
                {skillMatchScore}% match
              </span>
            </div>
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
              <span>Posted by {gig.client?.name}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default RecommendedGigs;