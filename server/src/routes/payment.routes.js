const express = require('express');
const { createOrder, verifyPayment, getMyPayments } = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

const router = express.Router();

router.get('/my-payments', protect, getMyPayments);
router.post('/create-order/:gigId', protect, authorizeRoles('client'), createOrder);
router.post('/verify', protect, authorizeRoles('client'), verifyPayment);

module.exports = router;