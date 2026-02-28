/**
 * Calculate GST amount
 */
const calculateGST = (basePrice, gstPercentage = 18) => {
  return (basePrice * gstPercentage) / 100;
};

/**
 * Calculate final price with GST and delivery
 */
const calculateFinalPrice = (basePrice, deliveryCharge = 50) => {
  const gstPercentage = parseFloat(process.env.GST_PERCENTAGE) || 18;
  const gst = calculateGST(basePrice, gstPercentage);
  const finalPrice = parseFloat(basePrice) + gst + parseFloat(deliveryCharge);
  
  return {
    basePrice: parseFloat(basePrice).toFixed(2),
    gst: gst.toFixed(2),
    gstPercentage,
    deliveryCharge: parseFloat(deliveryCharge).toFixed(2),
    finalPrice: finalPrice.toFixed(2)
  };
};

/**
 * Get date range for price predictions
 */
const getDateRange = (days = 30) => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString()
  };
};

/**
 * Check if current period is sale season
 */
const isSaleSeason = () => {
  const month = new Date().getMonth() + 1; // 1-12
  const saleMonths = [1, 7, 10, 11]; // Jan, July, Oct, Nov (New Year, Amazon Prime Day, Diwali, Black Friday)
  return saleMonths.includes(month);
};

/**
 * Format product with lowest price
 */
const formatProductWithPrice = (product, prices) => {
  if (!prices || prices.length === 0) {
    return {
      ...product,
      lowestPrice: null,
      platformName: null
    };
  }

  const lowestPrice = prices.reduce((min, p) => 
    p.price < min.price ? p : min
  );

  return {
    ...product,
    lowestPrice: lowestPrice.price,
    platformName: lowestPrice.platform_name,
    allPrices: prices
  };
};

/**
 * Optimize cart - find best platform for each product
 */
const optimizeCart = (productsWithPrices) => {
  const optimizedCart = [];
  let totalSavings = 0;
  let totalOriginal = 0;
  let totalOptimized = 0;

  productsWithPrices.forEach(product => {
    if (product.prices && product.prices.length > 0) {
      // Find lowest price
      const lowestPrice = product.prices.reduce((min, p) => 
        p.price < min.price ? p : min
      );

      // Find highest price for comparison
      const highestPrice = product.prices.reduce((max, p) => 
        p.price > max.price ? p : max
      );

      const savings = parseFloat(highestPrice.price) - parseFloat(lowestPrice.price);
      
      optimizedCart.push({
        productId: product.id,
        productName: product.name,
        selectedPlatform: lowestPrice.platform_name,
        selectedPrice: parseFloat(lowestPrice.price),
        platformId: lowestPrice.platform_id,
        savings: savings.toFixed(2),
        allOptions: product.prices.map(p => ({
          platform: p.platform_name,
          price: parseFloat(p.price)
        }))
      });

      totalSavings += savings;
      totalOriginal += parseFloat(highestPrice.price);
      totalOptimized += parseFloat(lowestPrice.price);
    }
  });

  return {
    items: optimizedCart,
    summary: {
      totalProducts: optimizedCart.length,
      totalOriginalCost: totalOriginal.toFixed(2),
      totalOptimizedCost: totalOptimized.toFixed(2),
      totalSavings: totalSavings.toFixed(2),
      savingsPercentage: totalOriginal > 0 
        ? ((totalSavings / totalOriginal) * 100).toFixed(2) 
        : 0
    }
  };
};

module.exports = {
  calculateGST,
  calculateFinalPrice,
  getDateRange,
  isSaleSeason,
  formatProductWithPrice,
  optimizeCart
};