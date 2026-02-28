const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const {
  signUp,
  signIn,
  signOut,
  refreshToken,
  forgotPassword,
  updatePassword,
  verifyEmail,
  getCurrentUser,
  deleteAccount
} = require('../controllers/authController');

// Public routes
router.post('/signup', signUp);
router.post('/signin', signIn);
router.post('/signout', signOut);
router.post('/refresh', refreshToken);
router.post('/forgot-password', forgotPassword);
router.post('/verify-email', verifyEmail);
router.get('/me', getCurrentUser);

// Protected routes
router.put('/password', authenticateUser, updatePassword);
router.delete('/account', authenticateUser, deleteAccount);

module.exports = router;