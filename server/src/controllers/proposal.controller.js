const Proposal = require('../models/Proposal');
const Gig = require('../models/Gig');
const { sendNotification } = require('../services/notification.service');
// @desc   Freelancer submits a proposal to a gig
// @route  POST /api/proposals/:gigId
// @access Freelancer only
const submitProposal = async (req, res) => {
  try {
    const { coverLetter, bidAmount, estimatedDays } = req.body;
    const gig = await Gig.findById(req.params.gigId);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.status !== 'open') {
      return res.status(400).json({ message: 'This gig is no longer accepting proposals' });
    }

    const proposal = await Proposal.create({
      gig: gig._id,
      freelancer: req.user._id,
      client: gig.client,
      coverLetter,
      bidAmount,
      estimatedDays,
    });
    await sendNotification({
      userId: gig.client,
      type: 'new_proposal',
      message: `You received a new proposal on "${gig.title}"`,
      link: `/dashboard/gigs/${gig._id}/proposals`,
    });
    res.status(201).json(proposal);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already applied to this gig' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get all proposals for a specific gig (client viewing applicants)
// @route  GET /api/proposals/gig/:gigId
// @access Client only (must own the gig)
const getProposalsForGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.gigId);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view these proposals' });
    }

    const proposals = await Proposal.find({ gig: req.params.gigId })
      .populate('freelancer', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(proposals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get proposals submitted by the logged-in freelancer
// @route  GET /api/proposals/my-proposals
// @access Freelancer only

const getMyProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find({ freelancer: req.user._id })
      .populate({
        path: 'gig',
        select: 'title budgetMin budgetMax status client',
        populate: { path: 'client', select: 'name avatar' },
      })
      .sort({ createdAt: -1 });

    res.json(proposals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Client accepts a proposal
// @route  PUT /api/proposals/:id/accept
// @access Client only
const acceptProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    if (proposal.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    proposal.status = 'accepted';
    await proposal.save();

    // Assign freelancer to gig and mark it in-progress
    await Gig.findByIdAndUpdate(proposal.gig, {
      assignedFreelancer: proposal.freelancer,
      status: 'in-progress',
    });

    // Reject all other pending proposals for this gig
    await Proposal.updateMany(
      { gig: proposal.gig, _id: { $ne: proposal._id }, status: 'pending' },
      { status: 'rejected' }
    );
    await sendNotification({
      userId: proposal.freelancer,
      type: 'proposal_accepted',
      message: `Your proposal was accepted!`,
      link: `/dashboard/proposals`,
    });
    res.json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Client rejects a proposal
// @route  PUT /api/proposals/:id/reject
// @access Client only
const rejectProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    if (proposal.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    proposal.status = 'rejected';
    await proposal.save();
    await sendNotification({
      userId: proposal.freelancer,
      type: 'proposal_rejected',
      message: `Your proposal was declined.`,
      link: `/dashboard/proposals`,
    });
    res.json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Client negotiates price with a counter-offer
// @route  PUT /api/proposals/:id/negotiate
// @access Client only
// @desc   Client sends a counter-offer
// @route  PUT /api/proposals/:id/negotiate
// @access Client only
const negotiateProposal = async (req, res) => {
  try {
    const { counterOffer } = req.body;
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });
    if (proposal.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    proposal.status = 'negotiating';
    proposal.clientCounterOffer = counterOffer;
    proposal.lastOfferBy = 'client';
    await proposal.save();

    await sendNotification({
      userId: proposal.freelancer,
      type: 'proposal_negotiate',
      message: `The client sent a counter-offer of ₹${counterOffer}`,
      link: `/dashboard/proposals`,
    });

    res.json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Freelancer accepts the client's counter-offer
// @route  PUT /api/proposals/:id/accept-counter
// @access Freelancer only
const acceptCounterOffer = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });
    if (proposal.freelancer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (proposal.status !== 'negotiating') {
      return res.status(400).json({ message: 'No active negotiation to accept' });
    }

    proposal.bidAmount = proposal.clientCounterOffer;
    proposal.status = 'accepted';
    await proposal.save();

    await Gig.findByIdAndUpdate(proposal.gig, {
      assignedFreelancer: proposal.freelancer,
      status: 'in-progress',
    });

    await Proposal.updateMany(
      { gig: proposal.gig, _id: { $ne: proposal._id }, status: { $in: ['pending', 'negotiating'] } },
      { status: 'rejected' }
    );

    await sendNotification({
      userId: proposal.client,
      type: 'proposal_accepted',
      message: `The freelancer accepted your counter-offer of ₹${proposal.bidAmount}`,
      link: `/dashboard/gigs/${proposal.gig}/proposals`,
    });

    res.json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Freelancer rejects the negotiation entirely (walks away)
// @route  PUT /api/proposals/:id/reject-negotiation
// @access Freelancer only
const rejectNegotiation = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });
    if (proposal.freelancer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    proposal.status = 'rejected';
    await proposal.save();

    await sendNotification({
      userId: proposal.client,
      type: 'proposal_rejected',
      message: `The freelancer declined the negotiation.`,
      link: `/dashboard/gigs/${proposal.gig}/proposals`,
    });

    res.json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Freelancer sends a new counter-offer back to the client
// @route  PUT /api/proposals/:id/counter
// @access Freelancer only
const freelancerCounter = async (req, res) => {
  try {
    const { newBid } = req.body;
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });
    if (proposal.freelancer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    proposal.bidAmount = newBid;
    proposal.status = 'negotiating';
    proposal.lastOfferBy = 'freelancer';
    await proposal.save();

    await sendNotification({
      userId: proposal.client,
      type: 'proposal_negotiate',
      message: `The freelancer countered with ₹${newBid}`,
      link: `/dashboard/gigs/${proposal.gig}/proposals`,
    });

    res.json(proposal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitProposal,
  getProposalsForGig,
  getMyProposals,
  acceptProposal,
  rejectProposal,
  negotiateProposal,acceptCounterOffer, rejectNegotiation, freelancerCounter,
};