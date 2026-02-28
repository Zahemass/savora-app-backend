const { calculateFinalPrice } = require('../utils/helpers');

/**
 * Estimate final price with GST and delivery
 */
const estimateFinalPrice = async (req, res) => {
  try {
    const { basePrice, deliveryCharge } = req.body;

    if (!basePrice || isNaN(basePrice)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid base price'
      });
    }

    const delivery = deliveryCharge || parseFloat(process.env.DELIVERY_CHARGE) || 50;
    const priceBreakdown = calculateFinalPrice(basePrice, delivery);

    res.json({
      success: true,
      data: priceBreakdown
    });
  } catch (error) {
    console.error('Estimate final price error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Estimate cart total with all charges
 */
const estimateCartTotal = async (req, res) => {
  try {
    const { items, deliveryCharge } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide items array with prices'
      });
    }

    const delivery = deliveryCharge || parseFloat(process.env.DELIVERY_CHARGE) || 50;
    const gstPercentage = parseFloat(process.env.GST_PERCENTAGE) || 18;

    let subtotal = 0;
    const itemsWithDetails = items.map(item => {
      const price = parseFloat(item.price);
      const quantity = parseInt(item.quantity) || 1;
      const itemTotal = price * quantity;
      subtotal += itemTotal;

      return {
        name: item.name || 'Product',
        price: price.toFixed(2),
        quantity,
        total: itemTotal.toFixed(2)
      };
    });

    const gst = (subtotal * gstPercentage) / 100;
    const finalTotal = subtotal + gst + delivery;

    res.json({
      success: true,
      data: {
        items: itemsWithDetails,
        subtotal: subtotal.toFixed(2),
        gst: gst.toFixed(2),
        gstPercentage,
        deliveryCharge: delivery.toFixed(2),
        finalTotal: finalTotal.toFixed(2)
      }
    });
  } catch (error) {
    console.error('Estimate cart total error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  estimateFinalPrice,
  estimateCartTotal
};