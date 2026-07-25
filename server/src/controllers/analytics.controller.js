const Proposal = require('../models/Proposal');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Freelancer = require('../models/Freelancer');

const getFreelancerAnalytics = async (req, res) => {
  try {
    const freelancerId = req.user._id;

    const totalProposals = await Proposal.countDocuments({ freelancer: freelancerId });
    const acceptedProposals = await Proposal.countDocuments({ freelancer: freelancerId, status: 'accepted' });
    const pendingProposals = await Proposal.countDocuments({ freelancer: freelancerId, status: 'pending' });

    const successRate = totalProposals > 0 ? Math.round((acceptedProposals / totalProposals) * 100) : 0;

    const payments = await Payment.find({ freelancer: freelancerId, status: 'paid' });
    const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);

    const reviews = await Review.find({ reviewee: freelancerId })
      .populate('reviewer', 'name avatar')
      .populate('gig', 'title')
      .sort({ createdAt: -1 });

    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    // Rating distribution — how many 5-star, 4-star, etc.
    const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      ratingBreakdown[r.rating] = (ratingBreakdown[r.rating] || 0) + 1;
    });

    const monthlyEarnings = {};
    payments.forEach((p) => {
      const month = new Date(p.createdAt).toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlyEarnings[month] = (monthlyEarnings[month] || 0) + p.amount;
    });

    const freelancerProfile = await Freelancer.findOne({ user: freelancerId });

    res.json({
      totalProposals,
      acceptedProposals,
      pendingProposals,
      successRate,
      totalEarnings,
      totalReviews: reviews.length,
      avgRating,
      monthlyEarnings,
      ratingBreakdown,
      recentReviews: reviews.slice(0, 5), // 5 most recent, with reviewer + gig populated
      profileViews: freelancerProfile?.profileViews || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getFreelancerAnalytics };