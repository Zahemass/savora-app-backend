const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const {
  getGroceryCategories,
  getGroceryItemsByCategory,
  saveGroceryPlan,
  getUserGroceryPlan,
  calculateGroceryPlan
} = require('../controllers/groceryController');

router.get('/categories', getGroceryCategories);
router.get('/items/:category', getGroceryItemsByCategory);
router.post('/plan', authenticateUser, saveGroceryPlan);
router.get('/plan', authenticateUser, getUserGroceryPlan);
router.post('/calculate', calculateGroceryPlan);

module.exports = router;