const express = require('express');
const { recommendFreelancers, recommendGigs, getTrendingSkills } = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

const router = express.Router();

router.get('/recommend-freelancers/:gigId', protect, authorizeRoles('client'), recommendFreelancers);
router.get('/recommend-gigs', protect, authorizeRoles('freelancer'), recommendGigs);
router.get('/trending-skills', getTrendingSkills);

module.exports = router;