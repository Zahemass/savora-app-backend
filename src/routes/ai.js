const express = require('express');
const router = express.Router();
const { authenticateUser, optionalAuth } = require('../middleware/auth');
const {
  chatWithAI,
  getProductRecommendation,
  getShoppingTips,
  analyzeCart,
  getConversationHistory
} = require('../controllers/aiController');

// Public routes
router.post('/chat', optionalAuth, chatWithAI);
router.post('/recommend', getProductRecommendation);
router.get('/tips', getShoppingTips);
router.post('/analyze-cart', analyzeCart);

// Protected routes
router.get('/history', authenticateUser, getConversationHistory);

module.exports = router;