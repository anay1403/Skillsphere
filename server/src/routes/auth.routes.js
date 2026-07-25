const express = require('express');
const passport = require('../config/passport');
const generateToken = require('../utils/generateToken');
const {
  registerUser,
  loginUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
  resendVerification,
} = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.post('/resend-verification', resendVerification);
// Step 1: redirect user to Google's login screen
router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);

// Step 2: Google redirects back here after login
router.get('/google/callback', (req, res, next) => {
  passport.authenticate('google', { session: false }, (err, user, info) => {
    if (err) {
      return res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
    }

    if (!user) {
      // No existing account with this Google email — send them to register first
      return res.redirect(`${process.env.CLIENT_URL}/login?error=no_account`);
    }

    const token = generateToken(user._id, user.role);
    const userData = encodeURIComponent(
      JSON.stringify({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      })
    );

    res.redirect(`${process.env.CLIENT_URL}/oauth-success?token=${token}&user=${userData}`);
  })(req, res, next);
});
module.exports = router;

