const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');
const {
  searchProducts,
  getProductComparison,
  getCategories
} = require('../controllers/productController');

router.get('/search', optionalAuth, searchProducts);
router.get('/categories', getCategories);
router.get('/:id/compare', getProductComparison);

module.exports = router;