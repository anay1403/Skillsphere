import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyProposalsThunk, acceptCounterOfferThunk,
  rejectNegotiationThunk,
  freelancerCounterThunk,} from '../../features/proposals/proposalSlice';
import { Link } from 'react-router-dom';
const statusColors = {
  pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  accepted: 'bg-green-50 text-green-700 border-green-200',
  rejected: 'bg-red-50 text-red-600 border-red-200',
  negotiating: 'bg-blue-50 text-blue-700 border-blue-200',
};

const MyProposals = () => {
  const dispatch = useDispatch();
  const { myProposals, isLoading } = useSelector((state) => state.proposals);
  const [newBids, setNewBids] = useState({});

  const handleAcceptCounter = (id) => dispatch(acceptCounterOfferThunk(id));
  const handleRejectNegotiation = (id) => dispatch(rejectNegotiationThunk(id));
  const handleSendCounter = (id) => {
    const bid = newBids[id];
    if (!bid) return;
    dispatch(freelancerCounterThunk({ id, newBid: Number(bid) }));
  };
  useEffect(() => {
    dispatch(fetchMyProposalsThunk());
  }, [dispatch]);

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">My Proposals</h2>
      <p className="text-gray-500 text-sm mb-8">Track the status of your applications</p>

      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}

      {!isLoading && myProposals.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">You haven't submitted any proposals yet.</p>
        </div>
      )}

      <div className="grid gap-4">
        {myProposals.map((proposal) => (
          <div key={proposal._id} className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-heading text-lg text-[#0B1F3A]">{proposal.gig?.title}</h3>
              <span className={`text-xs px-2.5 py-1 rounded-full border ${statusColors[proposal.status]}`}>
                {proposal.status}
              </span>
            </div>
            <p className="text-gray-500 text-sm mb-3 line-clamp-2">{proposal.coverLetter}</p>
            <div className="flex gap-4 text-xs text-gray-400">
              <span>Bid: ₹{proposal.bidAmount}</span>
              <span>{proposal.estimatedDays} days</span>
              {proposal.clientCounterOffer && (
                <span className="text-blue-600">Counter offer: ₹{proposal.clientCounterOffer}</span>
              )}
            </div>
            {proposal.status === 'negotiating' && proposal.lastOfferBy === 'client' && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mt-3">
                <p className="text-sm text-blue-800 mb-3">
                  Client countered with <span className="font-semibold">₹{proposal.clientCounterOffer}</span>
                </p>
                <div className="flex gap-2 items-center flex-wrap">
                  <button
                    onClick={() => handleAcceptCounter(proposal._id)}
                    className="bg-[#0B1F3A] text-white px-4 py-2 rounded-md text-xs font-medium hover:bg-[#132B4D] transition"
                  >
                    Accept ₹{proposal.clientCounterOffer}
                  </button>
                  <button
                    onClick={() => handleRejectNegotiation(proposal._id)}
                    className="border border-gray-300 text-gray-600 px-4 py-2 rounded-md text-xs font-medium hover:bg-gray-50 transition"
                  >
                    Reject
                  </button>
                  <input
                    type="number"
                    placeholder="Counter ₹"
                    value={newBids[proposal._id] || ''}
                    onChange={(e) => setNewBids({ ...newBids, [proposal._id]: e.target.value })}
                    className="border border-gray-300 px-3 py-2 rounded-md text-xs w-28 focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
                  />
                  <button
                    onClick={() => handleSendCounter(proposal._id)}
                    className="border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md text-xs font-medium hover:bg-gray-50 transition"
                  >
                    Counter Back
                  </button>
                </div>
              </div>
            )}

            {proposal.status === 'negotiating' && proposal.lastOfferBy === 'freelancer' && (
              <p className="text-xs text-blue-700 mt-2">
                You countered with ₹{proposal.bidAmount} — awaiting client's response.
              </p>
            )}
            {proposal.gig?.status === 'completed' && (
              <Link
                to={`/dashboard/review/${proposal.gig._id}`}
                className="text-xs border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition inline-block mt-2"
              >
                Leave a Review
              </Link>
            )}
            {proposal.status === 'accepted' && (
              <Link
                to={`/dashboard/progress/${proposal.gig._id}`}
                className="text-xs border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition inline-block mt-2"
              >
                Track Progress
              </Link>
            )}
            <Link
              to={`/dashboard/chat/${proposal.gig?.client?._id}`}
              className="text-xs text-[#0B1F3A] font-medium hover:text-[#C9A24B] transition underline"
            >
              Message {proposal.gig?.client?.name}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyProposals;