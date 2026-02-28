const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middleware/auth');
const {
  getTrendingProducts,
  getPriceUpdates,
  getDashboardSummary
} = require('../controllers/dashboardController');

router.get('/trending', optionalAuth, getTrendingProducts);
router.get('/updates', getPriceUpdates);
router.get('/summary', getDashboardSummary);

module.exports = router;