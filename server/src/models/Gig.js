const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    dueDate: { type: Date },
    isCompleted: { type: Boolean, default: false },
  },
  { _id: true }
);
const progressLogEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true }, // e.g. "Task created", "Marked done", "Verified", "File attached"
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    isDone: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    deadline: { type: Date, default: null },
    reminderSent: { type: Boolean, default: false },
    fileUrl: { type: String, default: '' },
    fileType: { type: String, default: '' },
    progressLog: [progressLogEntrySchema],
  },
  { _id: true }
);
const gigSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    category: {
      type: String,
      required: true,
    },
    skillsRequired: [{ type: String }],
    invitedFreelancers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    budgetMin: {
      type: Number,
      required: true,
    },
    budgetMax: {
      type: Number,
      required: true,
    },
    milestones: [milestoneSchema],
    tasks: [taskSchema],
    location: {
      type: String,
      default: 'Remote',
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'completed', 'cancelled'],
      default: 'open',
    },
    assignedFreelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    attachments: [{ type: String }], // Cloudinary URLs, added later
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gig', gigSchema);