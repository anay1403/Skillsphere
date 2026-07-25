import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllPaymentsThunk } from '../../features/admin/adminSlice';

const statusStyles = {
  paid: 'bg-green-50 text-green-700 border-green-200',
  pending: 'bg-amber-50 text-amber-600 border-amber-200',
  failed: 'bg-red-50 text-red-600 border-red-200',
  refunded: 'bg-gray-50 text-gray-500 border-gray-200',
};

const AdminPayments = () => {
  const dispatch = useDispatch();
  const { payments, isPaymentsLoading, error } = useSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAllPaymentsThunk());
  }, [dispatch]);

  const totalPaid = payments
    ?.filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + (p.amount || 0), 0) || 0;

  const paidCount = payments?.filter((p) => p.status === 'paid').length || 0;
  const pendingCount = payments?.filter((p) => p.status === 'pending').length || 0;
  const failedCount = payments?.filter((p) => p.status === 'failed').length || 0;

  const summaryCards = [
    { label: 'Total Revenue', value: `₹${totalPaid.toLocaleString('en-IN')}`, icon: '💰' },
    { label: 'Paid Transactions', value: paidCount, icon: '✅' },
    { label: 'Pending', value: pendingCount, icon: '⏳' },
    { label: 'Failed', value: failedCount, icon: '⚠️' },
  ];

  return (
    <div>
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Payments</h2>
      <p className="text-gray-500 text-sm mb-8">Platform-wide payment monitoring</p>

      {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
          {error}
        </p>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {summaryCards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-gray-100 rounded-lg p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-400 text-xs uppercase tracking-wide">{card.label}</p>
              <span className="text-lg">{card.icon}</span>
            </div>
            <p className="font-heading text-2xl text-[#0B1F3A]">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Payments table */}
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm overflow-hidden">
        {isPaymentsLoading ? (
          <p className="text-gray-500 text-sm p-6">Loading payments...</p>
        ) : payments?.length === 0 ? (
          <p className="text-gray-400 text-sm p-6 text-center">No payments recorded yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-[#F7F5F0] text-left text-xs text-gray-500 uppercase tracking-wide">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Gig</th>
                <th className="px-5 py-3">Client</th>
                <th className="px-5 py-3">Freelancer</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments?.map((payment) => (
                <tr key={payment._id} className="border-t border-gray-100 hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                    {new Date(payment.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-5 py-4 text-[#0B1F3A] font-medium">
                    {payment.gig?.title || '—'}
                  </td>
                  <td className="px-5 py-4 text-gray-600">{payment.client?.name || '—'}</td>
                  <td className="px-5 py-4 text-gray-600">{payment.freelancer?.name || '—'}</td>
                  <td className="px-5 py-4 text-[#0B1F3A] font-medium">
                    ₹{(payment.amount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full border capitalize ${
                        statusStyles[payment.status] || 'bg-gray-50 text-gray-500 border-gray-200'
                      }`}
                    >
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminPayments;