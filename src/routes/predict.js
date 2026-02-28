const express = require('express');
const router = express.Router();
const {
  predictBuyOrWait,
  getPriceTrend
} = require('../controllers/predictController');

router.get('/:productId', predictBuyOrWait);
router.get('/:productId/trend', getPriceTrend);

module.exports = router;