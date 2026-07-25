const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'skillsphere/avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 300, height: 300, crop: 'fill' }],
  },
});

const portfolioStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'skillsphere/portfolio',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [{ width: 1000, crop: 'limit' }],
  },
});

const resumeStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'skillsphere/resumes',
    resource_type: 'raw',
    format: 'pdf',
    public_id: (req, file) => `resume-${req.user._id}-${Date.now()}`,
  },
});

const uploadResume = multer({
  storage: resumeStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed'));
    }
    cb(null, true);
  },
});
const verificationStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'skillsphere/verifications',
    resource_type: 'auto', // lets Cloudinary handle both images and raw PDFs
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
    public_id: (req, file) => `verification-${req.user._id}-${Date.now()}`,
  },
});

const uploadVerificationDoc = multer({
  storage: verificationStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error('Only PDF, JPG, PNG, or WEBP files are allowed'));
    }
    cb(null, true);
  },
});
const uploadAvatar = multer({ storage: avatarStorage, limits: { fileSize: 2 * 1024 * 1024 } });
const uploadPortfolio = multer({ storage: portfolioStorage, limits: { fileSize: 5 * 1024 * 1024 } });
const gigAttachmentStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'skillsphere/gig-attachments',
    resource_type: 'auto',
  },
});

const uploadGigAttachment = multer({
  storage: gigAttachmentStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
});
const chatFileStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'skillsphere/chat-files',
    resource_type: 'auto',
  },
});

const uploadChatFile = multer({
  storage: chatFileStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
});
const taskFileStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'skillsphere/task-files',
    resource_type: 'auto',
  },
});

const uploadTaskFile = multer({
  storage: taskFileStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
});
module.exports = { uploadAvatar, uploadPortfolio, uploadResume, uploadVerificationDoc ,uploadGigAttachment, uploadChatFile, uploadTaskFile};