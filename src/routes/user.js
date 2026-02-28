const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const {
  getUserProfile,
  updateUserProfile,
  getUserSearchHistory,
  addToFavorites,
  removeFromFavorites,
  getUserFavorites
} = require('../controllers/userController');

router.get('/profile', authenticateUser, getUserProfile);
router.put('/profile', authenticateUser, updateUserProfile);
router.get('/search-history', authenticateUser, getUserSearchHistory);
router.post('/favorites', authenticateUser, addToFavorites);
router.delete('/favorites/:productId', authenticateUser, removeFromFavorites);
router.get('/favorites', authenticateUser, getUserFavorites);

module.exports = router;