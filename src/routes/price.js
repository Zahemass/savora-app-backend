const express = require('express');
const router = express.Router();
const {
  estimateFinalPrice,
  estimateCartTotal
} = require('../controllers/priceController');

router.post('/estimate', estimateFinalPrice);
router.post('/cart-total', estimateCartTotal);

module.exports = router;