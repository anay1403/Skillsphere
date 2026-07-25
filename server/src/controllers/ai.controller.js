const Gig = require('../models/Gig');
const Freelancer = require('../models/Freelancer');
const User = require('../models/User');
const { calculateSkillMatch } = require('../services/ai.service');

// @desc   Get AI-recommended freelancers for a specific gig, ranked by skill match + rating
// @route  GET /api/ai/recommend-freelancers/:gigId
// @access Client only (must own the gig)
const recommendFreelancers = async (req, res) => {
  try {
    const gig = await Gig.findById(req.params.gigId);
    if (!gig) return res.status(404).json({ message: 'Gig not found' });

    if (gig.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const freelancerProfiles = await Freelancer.find({ 'skills.0': { $exists: true } }).populate(
      'user',
      'name avatar reputationScore totalReviews'
    );

    // Skip any profile whose linked user no longer exists (orphaned data)
    const validProfiles = freelancerProfiles.filter((p) => p.user !== null);

    const scored = await Promise.all(
      validProfiles.map(async (profile) => {
        const skillScore = await calculateSkillMatch(gig.skillsRequired, profile.skills);
        return {
          freelancer: profile.user,
          hourlyRate: profile.hourlyRate,
          isVerified: profile.verificationStatus === 'verified',
          skills: profile.skills,
          skillMatchScore: skillScore,
        };
      })
    );

    const ranked = scored
      .map((item) => ({
        ...item,
        finalScore: Math.round(item.skillMatchScore * 0.7 + (item.freelancer.reputationScore || 0) * 20 * 0.3),
      }))
      .sort((a, b) => b.finalScore - a.finalScore)
      .slice(0, 10);

    res.json(ranked);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// @desc   Get personalized gig recommendations for the logged-in freelancer
// @route  GET /api/ai/recommend-gigs
// @access Freelancer only
const recommendGigs = async (req, res) => {
  try {
    const profile = await Freelancer.findOne({ user: req.user._id });
    if (!profile || !profile.skills?.length) {
      return res.json([]); // no skills set up yet — nothing to base recommendations on
    }

    const openGigs = await Gig.find({ status: 'open' }).populate('client', 'name avatar');

    const scored = await Promise.all(
      openGigs.map(async (gig) => {
        const skillScore = await calculateSkillMatch(gig.skillsRequired, profile.skills);
        return { gig, skillMatchScore: skillScore };
      })
    );

    const ranked = scored
      .filter((item) => item.skillMatchScore > 20) // filter out weak/irrelevant matches
      .sort((a, b) => b.skillMatchScore - a.skillMatchScore)
      .slice(0, 10);

    res.json(ranked);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc   Detect trending skills across recently posted gigs
// @route  GET /api/ai/trending-skills
// @access Public
const getTrendingSkills = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentGigs = await Gig.find({ createdAt: { $gte: thirtyDaysAgo } }).select('skillsRequired');

    const skillCounts = {};
    recentGigs.forEach((gig) => {
      gig.skillsRequired?.forEach((skill) => {
        const normalized = skill.trim().toLowerCase();
        skillCounts[normalized] = (skillCounts[normalized] || 0) + 1;
      });
    });

    const trending = Object.entries(skillCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    res.json(trending);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { recommendFreelancers, recommendGigs, getTrendingSkills };