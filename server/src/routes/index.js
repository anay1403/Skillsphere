const express = require('express');
const authRoutes = require('./auth.routes');
const gigRoutes = require('./gig.routes');
const proposalRoutes = require('./proposal.routes');
const messageRoutes = require('./message.routes');
const reviewRoutes = require('./review.routes');
const userRoutes = require('./user.routes');
const freelancerRoutes = require('./freelancer.routes');
const notificationRoutes = require('./notification.routes');
const adminRoutes = require('./admin.routes');
const paymentRoutes = require('./payment.routes');
const analyticsRoutes = require('./analytics.routes');
const aiRoutes = require('./ai.routes');

const router = express.Router();

router.use('/reviews', reviewRoutes);
router.use('/auth', authRoutes);
router.use('/gigs', gigRoutes);
router.use('/proposals', proposalRoutes);
router.use('/messages', messageRoutes);
router.use('/users', userRoutes);
router.use('/freelancers', freelancerRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);
router.use('/payments', paymentRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/ai', aiRoutes);
module.exports = router;