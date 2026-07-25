const User = require('../models/User');
const Gig = require('../models/Gig');
const Freelancer = require('../models/Freelancer');
const Payment = require('../models/Payment');

// @desc   Get all users (for admin management table)
// @route  GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    const freelancerProfiles = await Freelancer.find({}, 'user isVerified verificationStatus');

    const verificationMap = {};
    freelancerProfiles.forEach((f) => {
      verificationMap[f.user.toString()] = {
        isVerified: f.isVerified,
        verificationStatus: f.verificationStatus,
      };
    });

    const usersWithVerification = users.map((u) => ({
      ...u,
      isVerified: verificationMap[u._id.toString()]?.isVerified || false,
      verificationStatus: verificationMap[u._id.toString()]?.verificationStatus || 'unverified',
    }));

    res.json(usersWithVerification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Admin manually toggles a freelancer's verified badge on/off
// @route  PUT /api/admin/users/:userId/verify
const toggleVerifyFreelancer = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.params.userId });
    if (!profile) return res.status(404).json({ message: 'Freelancer profile not found' });

    profile.isVerified = !profile.isVerified;
    profile.verificationStatus = profile.isVerified ? 'verified' : 'unverified';
    if (!profile.isVerified) profile.verificationRejectionReason = '';

    await profile.save();
    res.json({ userId: req.params.userId, isVerified: profile.isVerified, verificationStatus: profile.verificationStatus });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Suspend or unsuspend a user
// @route  PUT /api/admin/users/:id/suspend
const toggleSuspendUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isSuspended = !user.isSuspended;
    await user.save();

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get all pending verification requests
// @route  GET /api/admin/verification-requests
const getVerificationRequests = async (req, res) => {
  try {
    const requests = await Freelancer.find({ verificationStatus: 'pending' })
      .populate('user', 'name email');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Approve or reject a verification request
// @route  PUT /api/admin/verification-requests/:userId
const reviewVerification = async (req, res) => {
  try {
    const { decision, reason } = req.body;
    const profile = await Freelancer.findOne({ user: req.params.userId });
    if (!profile) return res.status(404).json({ message: 'Freelancer profile not found' });

    if (decision === 'approve') {
      profile.verificationStatus = 'verified';
      profile.isVerified = true;
      profile.verificationRejectionReason = '';
    } else {
      profile.verificationStatus = 'rejected';
      profile.isVerified = false;
      profile.verificationRejectionReason = reason || 'Documents did not meet requirements';
    }

    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Platform-wide analytics for admin overview
// @route  GET /api/admin/analytics
const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalClients = await User.countDocuments({ role: 'client' });
    const totalFreelancers = await User.countDocuments({ role: 'freelancer' });
    const activeFreelancers = await User.countDocuments({ role: 'freelancer', isSuspended: false });

    const totalGigs = await Gig.countDocuments();
    const openGigs = await Gig.countDocuments({ status: 'open' });
    const inProgressGigs = await Gig.countDocuments({ status: 'in-progress' });
    const completedGigs = await Gig.countDocuments({ status: 'completed' });

    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const jobSuccessRate = totalGigs > 0 ? Math.round((completedGigs / totalGigs) * 100) : 0;
    const platformRevenue = totalRevenue[0]?.total || 0;

    const topCategories = await Gig.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.json({
      totalUsers,
      totalClients,
      totalFreelancers,
      activeFreelancers,
      totalGigs,
      openGigs,
      inProgressGigs,
      completedGigs,
      jobSuccessRate,
      topCategories,
      platformRevenue,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   All payments, for admin monitoring
// @route  GET /api/admin/payments
const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('gig', 'title')
      .populate('client', 'name')
      .populate('freelancer', 'name')
      .sort({ createdAt: -1 });
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllUsers,
  toggleSuspendUser,
  getAnalytics,
  getVerificationRequests,
  reviewVerification,
  getAllPayments,
  toggleVerifyFreelancer,
};