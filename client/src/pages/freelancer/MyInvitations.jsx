import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchMyInvitations } from '../../features/gigs/gigAPI';

const MyInvitations = () => {
  const [gigs, setGigs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMyInvitations()
      .then(setGigs)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Invitations</h2>
      <p className="text-gray-500 text-sm mb-8">Gigs where clients have invited you to apply</p>

      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}

      {!isLoading && gigs.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">No invitations yet.</p>
        </div>
      )}

      <div className="grid gap-4">
        {gigs.map((gig) => (
          <Link
            to={`/dashboard/gig/${gig._id}`}
            key={gig._id}
            className="block bg-white border border-gray-100 rounded-lg p-6 shadow-sm hover:shadow-md transition"
          >
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-heading text-lg text-[#0B1F3A]">{gig.title}</h3>
              <span className="text-xs bg-[#C9A24B] text-white px-2.5 py-1 rounded-full flex-shrink-0">
                Invited
              </span>
            </div>
            <p className="text-gray-500 text-sm mb-3 line-clamp-2">{gig.description}</p>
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

export default MyInvitations;