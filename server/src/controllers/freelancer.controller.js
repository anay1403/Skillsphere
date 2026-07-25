const Freelancer = require('../models/Freelancer');

// @desc   Get or create the logged-in freelancer's own profile
// @route  GET /api/freelancers/me
// @access Freelancer only
const getMyFreelancerProfile = async (req, res) => {
  try {
    let profile = await Freelancer.findOne({ user: req.user._id });

    // Auto-create an empty profile on first visit, so frontend always has something to render
    if (!profile) {
      profile = await Freelancer.create({ user: req.user._id });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Get a freelancer's public profile by their User ID
// @route  GET /api/freelancers/:userId
// @access Public
const getFreelancerProfile = async (req, res) => {
  try {
    const profile = await Freelancer.findOneAndUpdate(
      { user: req.params.userId },
      { $inc: { profileViews: 1 } }, // increment view count on every fetch
      { returnDocument: 'after' }
    ).populate('user', 'name email avatar reputationScore totalReviews');

    if (!profile) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Update basic profile fields (bio, hourlyRate, skills)
// @route  PUT /api/freelancers/me
// @access Freelancer only
const updateFreelancerProfile = async (req, res) => {
  try {
    const { bio, hourlyRate, skills } = req.body;

    let profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile) {
      profile = new Freelancer({ user: req.user._id });
    }

    if (bio !== undefined) profile.bio = bio;
    if (hourlyRate !== undefined) profile.hourlyRate = hourlyRate;
    if (skills !== undefined) profile.skills = skills;

    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Add a work experience entry
// @route  POST /api/freelancers/me/experience
const addExperience = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    profile.experience.push(req.body);
    await profile.save();
    res.status(201).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Delete a work experience entry
// @route  DELETE /api/freelancers/me/experience/:expId
const deleteExperience = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    profile.experience = profile.experience.filter(
      (exp) => exp._id.toString() !== req.params.expId
    );
    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Add a portfolio item
// @route  POST /api/freelancers/me/portfolio
const addPortfolioItem = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    const { title, description, projectLink } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'Portfolio image is required' });
    }

    profile.portfolio.push({
      title,
      description,
      projectLink,
      imageUrl: req.file.path,
    });

    await profile.save();
    res.status(201).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Delete a portfolio item
// @route  DELETE /api/freelancers/me/portfolio/:itemId
const deletePortfolioItem = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    profile.portfolio = profile.portfolio.filter(
      (item) => item._id.toString() !== req.params.itemId
    );
    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Upload/replace resume
// @route  PUT /api/freelancers/me/resume
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const profile = await Freelancer.findOneAndUpdate(
      { user: req.user._id },
      { resumeUrl: req.file.path },
      { new: true, upsert: true }
    );

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Set weekly availability slots (replaces entire list)
// @route  PUT /api/freelancers/me/availability
const setAvailability = async (req, res) => {
  try {
    const { availability } = req.body;

    const profile = await Freelancer.findOneAndUpdate(
      { user: req.user._id },
      { availability },
      { new: true, upsert: true }
    );

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Add a certification
// @route  POST /api/freelancers/me/certifications
const addCertification = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    const { title, issuer, year } = req.body;
    profile.certifications.push({ title, issuer, year, fileUrl: req.file?.path || '' });

    await profile.save();
    res.status(201).json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Delete a certification
// @route  DELETE /api/freelancers/me/certifications/:certId
const deleteCertification = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    profile.certifications = profile.certifications.filter(
      (c) => c._id.toString() !== req.params.certId
    );
    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Freelancer submits a request to get verified
// @route  POST /api/freelancers/me/verification-request
const requestVerification = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    if (profile.verificationStatus === 'pending') {
      return res.status(400).json({ message: 'You already have a pending request' });
    }

    profile.verificationDoc = req.file?.path || profile.verificationDoc;
    profile.verificationNote = req.body.note || '';
    profile.verificationStatus = 'pending';
    profile.verificationRejectionReason = '';

    await profile.save();
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMyFreelancerProfile, getFreelancerProfile, updateFreelancerProfile,
  addExperience, deleteExperience, addPortfolioItem, deletePortfolioItem,
  uploadResume, setAvailability, addCertification, deleteCertification,requestVerification,
};