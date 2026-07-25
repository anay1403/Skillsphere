const express = require('express');
const {
  submitProposal,
  getProposalsForGig,
  getMyProposals,
  acceptProposal,
  rejectProposal,
  negotiateProposal,acceptCounterOffer, rejectNegotiation, freelancerCounter,
} = require('../controllers/proposal.controller');
const { protect } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

const router = express.Router();

router.get('/my-proposals', protect, authorizeRoles('freelancer'), getMyProposals);
router.get('/gig/:gigId', protect, authorizeRoles('client'), getProposalsForGig);

router.post('/:gigId', protect, authorizeRoles('freelancer'), submitProposal);

router.put('/:id/accept', protect, authorizeRoles('client'), acceptProposal);
router.put('/:id/reject', protect, authorizeRoles('client'), rejectProposal);
router.put('/:id/negotiate', protect, authorizeRoles('client'), negotiateProposal);
router.put('/:id/accept-counter', protect, authorizeRoles('freelancer'), acceptCounterOffer);
router.put('/:id/reject-negotiation', protect, authorizeRoles('freelancer'), rejectNegotiation);
router.put('/:id/counter', protect, authorizeRoles('freelancer'), freelancerCounter);
module.exports = router;