import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { createOrder, verifyPayment } from '../../features/payments/paymentAPI';

const PayFreelancer = () => {
  const { gigId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { order, paymentId } = await createOrder(gigId, Number(amount));

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'SkillSphere',
        description: 'Milestone Payment',
        order_id: order.id,
        handler: async (response) => {
          try {
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              paymentId,
            });
            setSuccess(true);
            setTimeout(() => navigate('/dashboard/gigs'), 1500);
          } catch (err) {
            setError('Payment verification failed');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: { color: '#0B1F3A' },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initiate payment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md">
      <h2 className="font-heading text-3xl text-[#0B1F3A] mb-1">Make Payment</h2>
      <p className="text-gray-500 text-sm mb-8">Pay your freelancer for completed work</p>

      {error && (
        <p className="bg-red-50 text-red-600 border border-red-200 p-3 rounded-md mb-5 text-sm">
          {error}
        </p>
      )}
      {success && (
        <p className="bg-green-50 text-green-700 border border-green-200 p-3 rounded-md mb-5 text-sm">
          Payment successful!
        </p>
      )}

      <form onSubmit={handlePay} className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <label className="block text-xs font-medium text-gray-600 mb-1.5 uppercase tracking-wide">
          Amount (₹)
        </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full border border-gray-300 p-3 rounded-md mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A24B] focus:border-transparent transition"
          required
        />

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#0B1F3A] text-white py-3 rounded-md text-sm font-medium tracking-wide hover:bg-[#132B4D] transition disabled:opacity-50"
        >
          {isLoading ? 'Processing...' : 'Pay Now'}
        </button>
      </form>
    </div>
  );
};

export default PayFreelancer;