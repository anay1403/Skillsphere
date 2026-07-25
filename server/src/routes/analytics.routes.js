const express = require('express');
const { getFreelancerAnalytics } = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

const router = express.Router();

router.get('/freelancer', protect, authorizeRoles('freelancer'), getFreelancerAnalytics);

module.exports = router;