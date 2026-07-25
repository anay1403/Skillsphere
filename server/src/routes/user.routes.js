const express = require('express');
const { uploadAvatar: uploadAvatarController } = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { uploadAvatar } = require('../middleware/upload.middleware');

const router = express.Router();

router.put('/avatar', protect, uploadAvatar.single('avatar'), uploadAvatarController);

module.exports = router;