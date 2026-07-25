const mongoose = require('mongoose');

const proposalSchema = new mongoose.Schema(
  {
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gig',
      required: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    coverLetter: {
      type: String,
      required: [true, 'Proposal description is required'],
    },
    bidAmount: {
      type: Number,
      required: true,
    },
    estimatedDays: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'negotiating'],
      default: 'pending',
    },
    clientCounterOffer: {
      type: Number,
      default: null,
    },
    lastOfferBy: {
      type: String,
      enum: ['freelancer', 'client'],
      default: 'freelancer',
    },
  },
  { timestamps: true }
);

// Prevent the same freelancer from submitting multiple proposals to the same gig
proposalSchema.index({ gig: 1, freelancer: 1 }, { unique: true });

module.exports = mongoose.model('Proposal', proposalSchema);