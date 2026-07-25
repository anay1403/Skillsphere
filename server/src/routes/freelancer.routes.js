const express = require('express');
const {
  getMyFreelancerProfile, getFreelancerProfile, updateFreelancerProfile,
  addExperience, deleteExperience, addPortfolioItem, deletePortfolioItem,
  uploadResume, setAvailability, addCertification, deleteCertification,
  requestVerification,
} = require('../controllers/freelancer.controller');
const { protect } = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const { uploadPortfolio, uploadResume: uploadResumeMiddleware ,uploadVerificationDoc } = require('../middleware/upload.middleware');

const router = express.Router();
router.post(
  '/me/verification-request',
  protect,
  authorizeRoles('freelancer'),
  uploadVerificationDoc.single('document'),
  requestVerification
);
router.get('/me', protect, authorizeRoles('freelancer'), getMyFreelancerProfile);
router.put('/me', protect, authorizeRoles('freelancer'), updateFreelancerProfile);

router.post('/me/experience', protect, authorizeRoles('freelancer'), addExperience);
router.delete('/me/experience/:expId', protect, authorizeRoles('freelancer'), deleteExperience);

router.post(
  '/me/portfolio',
  protect,
  authorizeRoles('freelancer'),
  uploadPortfolio.single('image'),
  addPortfolioItem
);
router.delete('/me/portfolio/:itemId', protect, authorizeRoles('freelancer'), deletePortfolioItem);
router.post('/me/certifications', protect, authorizeRoles('freelancer'), addCertification);
router.delete('/me/certifications/:certId', protect, authorizeRoles('freelancer'), deleteCertification);
router.post('/me/certifications', protect, authorizeRoles('freelancer'), addCertification);
router.delete('/me/certifications/:certId', protect, authorizeRoles('freelancer'), deleteCertification);


router.put(
  '/me/resume',
  protect,
  authorizeRoles('freelancer'),
  uploadResumeMiddleware.single('resume'),
  uploadResume
);
router.put(
  '/me/resume',
  protect,
  authorizeRoles('freelancer'),
  uploadResumeMiddleware.single('resume'),
  uploadResume
);

router.put('/me/availability', protect, authorizeRoles('freelancer'), setAvailability);

// Public — must come after /me routes so "me" isn't parsed as a :userId
router.get('/:userId', getFreelancerProfile);

module.exports = router;