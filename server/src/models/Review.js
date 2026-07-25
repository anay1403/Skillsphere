const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gig',
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: true, // true because it's tied to a real completed gig
    },
  },
  { timestamps: true }
);

// One review per person per gig (client reviews freelancer once, freelancer reviews client once)
reviewSchema.index({ gig: 1, reviewer: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);