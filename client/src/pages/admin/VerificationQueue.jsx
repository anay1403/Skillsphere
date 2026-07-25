import { useEffect, useState } from 'react';
import axiosInstance from '../../services/axiosInstance';

const VerificationQueue = () => {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState('');

  const loadRequests = () => {
    setIsLoading(true);
    axiosInstance
      .get('/admin/verification-requests')
      .then((res) => setRequests(res.data))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleApprove = async (userId) => {
    await axiosInstance.put(`/admin/verification-requests/${userId}`, { decision: 'approve' });
    loadRequests();
  };

  const handleReject = async (userId) => {
    await axiosInstance.put(`/admin/verification-requests/${userId}`, {
      decision: 'reject',
      reason,
    });
    setRejectingId(null);
    setReason('');
    loadRequests();
  };

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Verification Requests</h2>
      <p className="text-gray-500 text-sm mb-8">Review freelancer documents and approve or reject</p>

      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}

      {!isLoading && requests.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500 text-sm">No pending requests. All caught up.</p>
        </div>
      )}

      <div className="grid gap-4">
        {requests.map((r) => (
          <div key={r._id} className="bg-white border border-gray-100 rounded-lg p-6 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-medium text-[#0B1F3A] text-sm">{r.user?.name}</p>
                <p className="text-gray-400 text-xs">{r.user?.email}</p>
              </div>
              <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full">
                Pending Review
              </span>
            </div>

            {r.verificationNote && (
              <p className="text-gray-600 text-sm mb-3">"{r.verificationNote}"</p>
            )}

            {r.verificationDoc && (
              
                <a href={r.verificationDoc}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-[#0B1F3A] underline hover:text-[#C9A24B] transition inline-block mb-4"
              >
                View Submitted Document
              </a>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => handleApprove(r.user._id)}
                className="text-xs bg-[#0B1F3A] text-white px-4 py-2 rounded-md font-medium hover:bg-[#132B4D] transition"
              >
                Approve
              </button>
              <button
                onClick={() => setRejectingId(r.user._id)}
                className="text-xs border border-gray-300 text-[#0B1F3A] px-4 py-2 rounded-md font-medium hover:bg-gray-50 transition"
              >
                Reject
              </button>
            </div>

            {rejectingId === r.user._id && (
              <div className="mt-4 border-t border-gray-100 pt-4">
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason for rejection"
                  className="w-full border border-gray-300 p-2.5 rounded-md text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => handleReject(r.user._id)}
                    className="text-xs bg-red-500 text-white px-4 py-2 rounded-md font-medium hover:bg-red-600 transition"
                  >
                    Confirm Reject
                  </button>
                  <button
                    onClick={() => setRejectingId(null)}
                    className="text-xs text-gray-400 px-4 py-2"
                  >
                    Cancel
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

export default VerificationQueue;