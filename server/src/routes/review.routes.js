const express = require('express');
const { createReview, getReviewsForUser } = require('../controllers/review.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/user/:userId', getReviewsForUser);
router.post('/:gigId', protect, createReview);

module.exports = router;