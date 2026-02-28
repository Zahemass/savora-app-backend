const express = require('express');
const router = express.Router();
const {
  optimizeCartController,
  getCartPlatformDistribution
} = require('../controllers/phantomController');

router.post('/optimize', optimizeCartController);
router.post('/distribution', getCartPlatformDistribution);

module.exports = router;