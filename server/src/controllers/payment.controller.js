const crypto = require('crypto');
const razorpay = require('../config/razorpay');
const Payment = require('../models/Payment');
const Gig = require('../models/Gig');
const { sendNotification } = require('../services/notification.service');

// @desc   Create a Razorpay order for a gig payment
// @route  POST /api/payments/create-order/:gigId
// @access Client only
const createOrder = async (req, res) => {
  console.log('createOrder hit', req.params.gigId, req.body);
  try {
    const gig = await Gig.findById(req.params.gigId);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (!gig.assignedFreelancer) {
      return res.status(400).json({ message: 'No freelancer assigned to this gig yet' });
    }

    const { amount } = req.body; // amount in rupees

    const order = await razorpay.orders.create({
      amount: amount * 100, // Razorpay expects paise
      currency: 'INR',
      receipt: `gig_${gig._id.toString().slice(-8)}_${Date.now()}`,

    });

    const payment = await Payment.create({
      gig: gig._id,
      client: req.user._id,
      freelancer: gig.assignedFreelancer,
      amount,
      razorpayOrderId: order.id,
    });

    res.status(201).json({ order, paymentId: payment._id });
  } catch (error) {
    console.error('createOrder error:', error);   // <-- add this line

    res.status(500).json({ message: error.message });
  }
};

// @desc   Verify payment after successful checkout on frontend
// @route  POST /api/payments/verify
// @access Client only
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body;

    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    const payment = await Payment.findByIdAndUpdate(
      paymentId,
      { razorpayPaymentId: razorpay_payment_id, status: 'paid' },
      { returnDocument: 'after' }
    );

    await sendNotification({
      userId: payment.freelancer,
      type: 'gig_completed',
      message: `You received a payment of ₹${payment.amount}`,
      link: `/dashboard/payments`,
    });

    res.json({ message: 'Payment verified successfully', payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get payment history for logged-in user (client or freelancer)
// @route  GET /api/payments/my-payments
const getMyPayments = async (req, res) => {
  try {
    const filter =
      req.user.role === 'client' ? { client: req.user._id } : { freelancer: req.user._id };

    const payments = await Payment.find(filter)
      .populate('gig', 'title')
      .populate('client', 'name')
      .populate('freelancer', 'name')
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createOrder, verifyPayment, getMyPayments };