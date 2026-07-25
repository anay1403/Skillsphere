const User = require('../models/User');

// @desc   Upload/update profile avatar
// @route  PUT /api/users/avatar
// @access Private
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image uploaded' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: req.file.path }, // Cloudinary gives us the hosted URL here
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadAvatar };