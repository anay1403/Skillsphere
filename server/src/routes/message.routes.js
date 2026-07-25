const express = require('express');
const { getConversation, getMyConversations,uploadChatFile } = require('../controllers/message.controller');
const { protect } = require('../middleware/auth.middleware');
const { uploadChatFile: uploadChatFileMiddleware } = require('../middleware/upload.middleware');

const router = express.Router();

router.get('/', protect, getMyConversations);
router.get('/:userId', protect, getConversation);
router.post('/upload', protect, uploadChatFileMiddleware.single('file'), uploadChatFile);

module.exports = router;