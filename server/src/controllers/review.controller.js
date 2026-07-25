const Review = require('../models/Review');
const Gig = require('../models/Gig');
const User = require('../models/User');
const { sendNotification } = require('../services/notification.service');
// Recalculate and store a user's average rating whenever a new review comes in
const updateReputationScore = async (userId) => {
  const reviews = await Review.find({ reviewee: userId });
  const total = reviews.length;
  const avg = total === 0 ? 0 : reviews.reduce((sum, r) => sum + r.rating, 0) / total;

  await User.findByIdAndUpdate(userId, {
    reputationScore: Math.round(avg * 10) / 10, // round to 1 decimal
    totalReviews: total,
  });
};

// @desc   Submit a review for a completed gig
// @route  POST /api/reviews/:gigId
// @access Client or Freelancer (whoever was part of the gig)
const createReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const gig = await Gig.findById(req.params.gigId);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.status !== 'completed') {
      return res.status(400).json({ message: 'You can only review completed gigs' });
    }

    const isClient = gig.client.toString() === req.user._id.toString();
    const isFreelancer = gig.assignedFreelancer?.toString() === req.user._id.toString();

    if (!isClient && !isFreelancer) {
      return res.status(403).json({ message: 'You were not part of this gig' });
    }

    // Determine who is being reviewed (the other party)
    const revieweeId = isClient ? gig.assignedFreelancer : gig.client;

    const review = await Review.create({
      gig: gig._id,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating,
      comment,
    });

    await updateReputationScore(revieweeId);
    await sendNotification({
      userId: revieweeId,
      type: 'new_review',
      message: `You received a new review!`,
      link: `/dashboard/profile/${req.user._id}`,
    });
    res.status(201).json(review);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You already reviewed this gig' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get all reviews for a specific user (their public profile reviews)
// @route  GET /api/reviews/user/:userId
const getReviewsForUser = async (req, res) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar')
      .populate('reviewee', 'name')
      .populate('gig', 'title')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createReview, getReviewsForUser };