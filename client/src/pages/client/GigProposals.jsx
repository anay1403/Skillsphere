import { useEffect,useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProposalsForGigThunk,
  acceptProposalThunk,
  rejectProposalThunk,negotiateProposalThunk,
} from '../../features/proposals/proposalSlice';
import { Link } from 'react-router-dom';
const statusColors = {
  pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  accepted: 'bg-green-50 text-green-700 border-green-200',
  rejected: 'bg-red-50 text-red-600 border-red-200',
  negotiating: 'bg-blue-50 text-blue-700 border-blue-200',
};

const GigProposals = () => {
  const { gigId } = useParams();
  const dispatch = useDispatch();
  const { gigProposals, isLoading } = useSelector((state) => state.proposals);
  const [counterOffers, setCounterOffers] = useState({});
  useEffect(() => {
    dispatch(fetchProposalsForGigThunk(gigId));
  }, [dispatch, gigId]);

  const handleAccept = (id) => dispatch(acceptProposalThunk(id));
  const handleReject = (id) => dispatch(rejectProposalThunk(id));
  const handleNegotiate = (proposalId) => {
    const amount = counterOffers[proposalId];
    if (!amount) return;
    dispatch(negotiateProposalThunk({ id: proposalId, counterOffer: Number(amount) }));
  };
  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Proposals</h2>
      <p className="text-gray-500 text-sm mb-8">Review applicants for this gig</p>

      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}

      {!isLoading && gigProposals.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">No proposals yet.</p>
        </div>
      )}

      <div className="grid gap-4">
        {gigProposals.map((proposal) => (
          <div key={proposal._id} className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-heading text-lg text-[#0B1F3A]">{proposal.freelancer?.name}</h3>
                <p className="text-gray-400 text-xs">{proposal.freelancer?.email}</p>
                <div className="flex gap-3">
                <Link
                  to={`/dashboard/chat/${proposal.freelancer._id}`}
                  className="text-xs text-[#0B1F3A] font-medium hover:text-[#C9A24B] transition underline"
                >
                  Message {proposal.freelancer.name}
                </Link>
                <Link
                  to={`/dashboard/profile/${proposal.freelancer._id}`}
                  className="text-xs text-gray-500 hover:text-[#0B1F3A] transition underline"
                >
                  View Profile
                </Link>
              </div>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full border ${statusColors[proposal.status]}`}>
                {proposal.status}
              </span>
            </div>

            <p className="text-gray-700 text-sm my-3">{proposal.coverLetter}</p>

            <div className="flex gap-4 text-xs text-gray-400 mb-4">
              <span>Bid: ₹{proposal.bidAmount}</span>
              <span>{proposal.estimatedDays} days</span>
            </div>

            {proposal.status === 'pending' && (
              <div className="flex gap-3 items-center flex-wrap">
                <button
                  onClick={() => handleAccept(proposal._id)}
                  className="bg-[#0B1F3A] text-white px-4 py-2 rounded-md text-xs font-medium hover:bg-[#132B4D] transition"
                >
                  Accept
                </button>
                <button
                  onClick={() => handleReject(proposal._id)}
                  className="border border-gray-300 text-gray-600 px-4 py-2 rounded-md text-xs font-medium hover:bg-gray-50 transition"
                >
                  Reject
                </button>
                <input
                  type="number"
                  placeholder="Counter offer ₹"
                  value={counterOffers[proposal._id] || ''}
                  onChange={(e) => setCounterOffers({ ...counterOffers, [proposal._id]: e.target.value })}
                  className="border border-gray-300 px-3 py-2 rounded-md text-xs w-32 focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
                />
                <button
                  onClick={() => handleNegotiate(proposal._id)}
                  className="border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md text-xs font-medium hover:bg-gray-50 transition"
                >
                  Send Counter
                </button>
              </div>
            )}

            {proposal.status === 'negotiating' && proposal.lastOfferBy === 'client' && (
              <p className="text-xs text-blue-700">
                Your counter offer of ₹{proposal.clientCounterOffer} is awaiting the freelancer's response.
              </p>
            )}

            {proposal.status === 'negotiating' && proposal.lastOfferBy === 'freelancer' && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-sm text-blue-800 mb-3">
                  Freelancer countered with <span className="font-semibold">₹{proposal.bidAmount}</span>
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleAccept(proposal._id)}
                    className="bg-[#0B1F3A] text-white px-4 py-2 rounded-md text-xs font-medium hover:bg-[#132B4D] transition"
                  >
                    Accept ₹{proposal.bidAmount}
                  </button>
                  <button
                    onClick={() => handleReject(proposal._id)}
                    className="border border-gray-300 text-gray-600 px-4 py-2 rounded-md text-xs font-medium hover:bg-gray-50 transition"
                  >
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GigProposals;