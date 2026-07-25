const Gig = require('../models/Gig');
const { sendNotification } = require('../services/notification.service');
// @desc   Create a new gig
// @route  POST /api/gigs
// @access Client only
const createGig = async (req, res) => {
  try {
    const { title, description, category, skillsRequired, budgetMin, budgetMax, milestones, location } = req.body;

    const gig = await Gig.create({
      client: req.user._id,
      title,
      description,
      category,
      skillsRequired,
      budgetMin,
      budgetMax,
      milestones,
      location,
    });

    res.status(201).json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Attach a document to a gig
// @route  POST /api/gigs/:id/attachments
// @access Client only (must own the gig)
const addAttachment = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    gig.attachments.push(req.file.path);
    await gig.save();

    res.status(201).json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Invite a freelancer to a gig
// @route   POST /api/gigs/:id/invite
// @access  Client only (must own the gig)
const inviteFreelancer = async (req, res) => {
  try {
    const { freelancerId } = req.body;
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (gig.invitedFreelancers.some((id) => id.toString() === freelancerId)) {
      return res.status(400).json({ message: 'Freelancer already invited to this gig' });
    }

    gig.invitedFreelancers.push(freelancerId);
    await gig.save();

    await sendNotification({
      userId: freelancerId,
      type: 'gig_invite',
      message: `You've been invited to apply for "${gig.title}"`,
      link: `/dashboard/gig/${gig._id}`,
    });

    res.json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get gigs the logged-in freelancer has been invited to
// @route  GET /api/gigs/my-invitations
// @access Freelancer only
const getMyInvitations = async (req, res) => {
  try {
    const gigs = await Gig.find({ invitedFreelancers: req.user._id, status: 'open' })
      .populate('client', 'name avatar')
      .sort({ createdAt: -1 });

    res.json(gigs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get all gigs (with optional filters)
// @route  GET /api/gigs
// @access Public
const getGigs = async (req, res) => {
  try {
    const { category, location, minBudget, maxBudget, search } = req.query;

    const filter = { status: 'open' };

    if (category) filter.category = { $regex: category, $options: 'i' };
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (minBudget) filter.budgetMin = { $gte: Number(minBudget) };
    if (maxBudget) filter.budgetMax = { $lte: Number(maxBudget) };
    if (search) filter.title = { $regex: search, $options: 'i' };

    const gigs = await Gig.find(filter)
      .populate('client', 'name email avatar reputationScore totalReviews')
      .sort({ createdAt: -1 });

    res.json(gigs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get single gig by ID
// @route  GET /api/gigs/:id
// @access Public
const getGigById = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id).populate('client', 'name email avatar reputationScore totalReviews');

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    res.json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get gigs posted by logged-in client
// @route  GET /api/gigs/my-gigs
// @access Client only
const getMyGigs = async (req, res) => {
  try {
    const gigs = await Gig.find({ client: req.user._id }).sort({ createdAt: -1 });
    res.json(gigs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update a gig
// @route  PUT /api/gigs/:id
// @access Client only (must own the gig)
const updateGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to edit this gig' });
    }

    Object.assign(gig, req.body);
    await gig.save();

    res.json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Delete a gig
// @route  DELETE /api/gigs/:id
// @access Client only (must own the gig)
const deleteGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this gig' });
    }

    await gig.deleteOne();
    res.json({ message: 'Gig deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Mark a gig as completed
// @route  PUT /api/gigs/:id/complete
// @access Client only (must own the gig)
const completeGig = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({ message: 'Gig not found' });
    }

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (gig.status !== 'in-progress') {
      return res.status(400).json({ message: 'Only in-progress gigs can be marked completed' });
    }

    gig.status = 'completed';
    await gig.save();

    res.json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Add a task to a gig's progress tracker
// @route  POST /api/gigs/:id/tasks
const addTask = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the client can add tasks' });
    }

    const { title, deadline } = req.body;

    gig.tasks.push({
      title,
      deadline: deadline || null,
      progressLog: [{ action: 'Task created', by: req.user._id }],
    });

    await gig.save();
    res.status(201).json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Freelancer marks a task as done (optionally attaching a file)
// @route  PUT /api/gigs/:id/tasks/:taskId/done
const markTaskDone = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.assignedFreelancer?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the assigned freelancer can mark tasks as done' });
    }

    const task = gig.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    task.isDone = !task.isDone;

    if (!task.isDone) {
      task.isVerified = false;
      task.progressLog.push({ action: 'Marked as not done', by: req.user._id });
    } else {
      task.progressLog.push({ action: 'Marked done by freelancer', by: req.user._id });
    }

    await gig.save();

    if (task.isDone) {
      await sendNotification({
        userId: gig.client,
        type: 'task_done',
        message: `Task "${task.title}" was marked done — please review`,
        link: `/dashboard/progress/${gig._id}`,
      });
    }

    res.json(gig);
  } catch (error) {
  console.error('markTaskDone error:', error);
  res.status(500).json({ message: error.message });
}
};

// @desc   Attach an optional file to a task (freelancer only, before/at marking done)
// @route  POST /api/gigs/:id/tasks/:taskId/upload
const uploadTaskFileHandler = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.assignedFreelancer?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const task = gig.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    task.fileUrl = req.file.path;
    task.fileType = req.file.mimetype;
    task.progressLog.push({ action: 'File attached by freelancer', by: req.user._id });

    await gig.save();
    res.json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Client verifies a completed task
// @route  PUT /api/gigs/:id/tasks/:taskId/verify
const verifyTask = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the client can verify tasks' });
    }

    const task = gig.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (!task.isDone) {
      return res.status(400).json({ message: 'Task must be marked done by freelancer first' });
    }

    task.isVerified = !task.isVerified;
    task.progressLog.push({
      action: task.isVerified ? 'Verified by client' : 'Verification revoked by client',
      by: req.user._id,
    });

    await gig.save();

    if (task.isVerified && gig.assignedFreelancer) {
      await sendNotification({
        userId: gig.assignedFreelancer,
        type: 'task_verified',
        message: `Your task "${task.title}" was verified by the client`,
        link: `/dashboard/progress/${gig._id}`,
      });
    }

    res.json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Delete a task
// @route  DELETE /api/gigs/:id/tasks/:taskId
const deleteTask = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    const isClient = gig.client.toString() === req.user._id.toString();
    if (!isClient) return res.status(403).json({ message: 'Not authorized' });

    gig.tasks = gig.tasks.filter((t) => t._id.toString() !== req.params.taskId);
    await gig.save();
    res.json(gig);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports = {
  createGig, getGigs, getGigById, getMyGigs, updateGig, deleteGig, completeGig,uploadTaskFileHandler,
  addTask, markTaskDone, verifyTask, deleteTask,addAttachment, inviteFreelancer, getMyInvitations,
};