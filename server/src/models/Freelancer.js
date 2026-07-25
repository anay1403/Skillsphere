const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
  },
  { _id: false }
);

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    company: { type: String, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date }, // empty = currently working there
    description: { type: String },
  },
  { _id: true }
);

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    issuer: { type: String, required: true },
    year: { type: Number },
    fileUrl: { type: String }, // Cloudinary URL, optional
  },
  { _id: true }
);

const portfolioItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    imageUrl: { type: String, required: true },
    projectLink: { type: String },
  },
  { _id: true }
);

const availabilitySlotSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true,
    },
    startTime: { type: String, required: true }, // e.g. "09:00"
    endTime: { type: String, required: true },   // e.g. "17:00"
  },
  { _id: true }
);

const freelancerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    bio: {
      type: String,
      default: '',
    },
    profileViews: {
      type: Number,
      default: 0,
    },
    skills: [skillSchema],
    portfolio: [portfolioItemSchema],
    resumeUrl: {
      type: String,
      default: '',
    },
    certifications: [certificationSchema],
    experience: [experienceSchema],
    availability: [availabilitySlotSchema],
    hourlyRate: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false, // admin manually verifies later (module 9)
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected'],
      default: 'unverified',
    },
    verificationDoc: { type: String, default: '' },     // Cloudinary URL
    verificationNote: { type: String, default: '' },      // freelancer's note, e.g. "attached Aadhar + certs"
    verificationRejectionReason: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Freelancer', freelancerSchema);