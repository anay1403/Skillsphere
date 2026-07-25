const express = require('express');
const {
  createGig, getGigs, getGigById, getMyGigs, updateGig, deleteGig, completeGig,
  addTask, markTaskDone, verifyTask, deleteTask,uploadTaskFileHandler,
  addAttachment, inviteFreelancer, getMyInvitations,
} = require('../controllers/gig.controller');
const { protect } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const { uploadGigAttachment, uploadTaskFile  } = require('../middleware/upload.middleware');

const router = express.Router();

// Public
router.get('/', getGigs);

// Specific/static routes MUST come before any /:id route
router.get('/my-gigs', protect, authorizeRoles('client'), getMyGigs);
router.get('/my-invitations', protect, authorizeRoles('freelancer'), getMyInvitations);

// Dynamic routes
router.get('/:id', getGigById);

router.post('/', protect, authorizeRoles('client'), createGig);
router.put('/:id', protect, authorizeRoles('client'), updateGig);
router.delete('/:id', protect, authorizeRoles('client'), deleteGig);
router.put('/:id/complete', protect, authorizeRoles('client'), completeGig);

router.post('/:id/tasks', protect, addTask);
router.post(
  '/:id/tasks/:taskId/upload',
  protect,
  authorizeRoles('freelancer'),
  uploadTaskFile.single('file'),
  uploadTaskFileHandler
);
router.put('/:id/tasks/:taskId/done', protect, markTaskDone);
router.put('/:id/tasks/:taskId/verify', protect, verifyTask);
router.delete('/:id/tasks/:taskId', protect, deleteTask);

router.post('/:id/attachments', protect, authorizeRoles('client'), uploadGigAttachment.single('document'), addAttachment);
router.post('/:id/invite', protect, authorizeRoles('client'), inviteFreelancer);

module.exports = router;