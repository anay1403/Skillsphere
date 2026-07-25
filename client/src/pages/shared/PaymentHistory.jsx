import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { fetchMyPayments } from '../../features/payments/paymentAPI';

const PaymentHistory = () => {
  const { user } = useSelector((state) => state.auth);
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMyPayments()
      .then(setPayments)
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Payments</h2>
      <p className="text-gray-500 text-sm mb-8">Your transaction history</p>

      {isLoading && <p className="text-gray-500 text-sm">Loading...</p>}

      {!isLoading && payments.length === 0 && (
        <div className="bg-white border border-gray-100 rounded-lg p-10 text-center">
          <p className="text-gray-500">No payments yet.</p>
        </div>
      )}

      <div className="grid gap-3">
        {payments.map((p) => (
          <div key={p._id} className="bg-white border border-gray-100 rounded-lg p-5 shadow-sm flex justify-between items-center">
            <div>
              <p className="font-medium text-[#0B1F3A] text-sm">{p.gig?.title}</p>
              <p className="text-gray-400 text-xs mt-1">
                {user.role === 'client' ? `To: ${p.freelancer?.name}` : `From: ${p.client?.name}`}
              </p>
            </div>
            <div className="text-right">
              <p className="font-heading text-lg text-[#0B1F3A]">₹{p.amount}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full ${p.status === 'paid' ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
                {p.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PaymentHistory;