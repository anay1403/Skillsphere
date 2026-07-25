const express = require('express');
const {
  getAllUsers,
  toggleSuspendUser,
  getVerificationRequests,
  reviewVerification,
  getAnalytics,
  getAllPayments,
  toggleVerifyFreelancer,
} = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin')); // every route below requires admin

router.get('/users', getAllUsers);
router.put('/users/:id/suspend', toggleSuspendUser);
router.get('/verification-requests', getVerificationRequests);
router.put('/verification-requests/:userId', reviewVerification);
router.get('/analytics', getAnalytics);
router.get('/payments', getAllPayments);
router.put('/users/:userId/verify', toggleVerifyFreelancer);
module.exports = router;