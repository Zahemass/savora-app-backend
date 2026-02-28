const { supabase } = require('../config/supabase');
const { getDateRange, isSaleSeason } = require('../utils/helpers');

/**
 * Predict buy or wait recommendation
 */
const predictBuyOrWait = async (req, res) => {
  try {
    const { productId } = req.params;

    // Get current price
    const { data: currentPrices, error: currentError } = await supabase
      .from('product_prices')
      .select('price, platform_id, platforms (name)')
      .eq('product_id', productId)
      .order('price', { ascending: true })
      .limit(1);

    if (currentError) throw currentError;

    if (!currentPrices || currentPrices.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Product not found or no prices available'
      });
    }

    const currentPrice = parseFloat(currentPrices[0].price);
    const currentPlatform = currentPrices[0].platforms.name;

    // Get price history (last 30 days)
    const { startDate } = getDateRange(30);
    
    const { data: priceHistory, error: historyError } = await supabase
      .from('price_history')
      .select('price, recorded_at')
      .eq('product_id', productId)
      .gte('recorded_at', startDate)
      .order('recorded_at', { ascending: false });

    if (historyError) throw historyError;

    // Calculate average price
    let averagePrice = currentPrice;
    let lowestHistoricalPrice = currentPrice;
    let highestHistoricalPrice = currentPrice;

    if (priceHistory && priceHistory.length > 0) {
      const prices = priceHistory.map(p => parseFloat(p.price));
      averagePrice = prices.reduce((sum, p) => sum + p, 0) / prices.length;
      lowestHistoricalPrice = Math.min(...prices);
      highestHistoricalPrice = Math.max(...prices);
    }

    // Decision logic
    let recommendation = 'BUY_NOW';
    let confidence = 0;
    let reason = '';

    const priceDiffFromAvg = ((currentPrice - averagePrice) / averagePrice) * 100;
    const priceDiffFromLowest = ((currentPrice - lowestHistoricalPrice) / lowestHistoricalPrice) * 100;

    // Check if it's sale season
    const inSaleSeason = isSaleSeason();

    if (inSaleSeason && priceDiffFromAvg > -5) {
      recommendation = 'WAIT';
      confidence = 75;
      reason = 'Sale season approaching. Prices may drop further.';
    } else if (priceDiffFromAvg > 10) {
      recommendation = 'WAIT';
      confidence = 80;
      reason = `Current price is ${priceDiffFromAvg.toFixed(1)}% above average. Better to wait.`;
    } else if (priceDiffFromLowest < 5) {
      recommendation = 'BUY_NOW';
      confidence = 90;
      reason = 'Price is near historical low. Good time to buy!';
    } else if (priceDiffFromAvg < -5) {
      recommendation = 'BUY_NOW';
      confidence = 85;
      reason = `Price is ${Math.abs(priceDiffFromAvg).toFixed(1)}% below average. Great deal!`;
    } else {
      recommendation = 'NEUTRAL';
      confidence = 60;
      reason = 'Price is stable. You can buy now or wait for better deals.';
    }

    res.json({
      success: true,
      data: {
        recommendation,
        confidence,
        reason,
        analysis: {
          currentPrice: currentPrice.toFixed(2),
          currentPlatform,
          averagePrice: averagePrice.toFixed(2),
          lowestHistoricalPrice: lowestHistoricalPrice.toFixed(2),
          highestHistoricalPrice: highestHistoricalPrice.toFixed(2),
          priceDifferenceFromAverage: priceDiffFromAvg.toFixed(2),
          inSaleSeason,
          dataPoints: priceHistory ? priceHistory.length : 0
        }
      }
    });
  } catch (error) {
    console.error('Predict buy or wait error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get price trend for a product
 */
const getPriceTrend = async (req, res) => {
  try {
    const { productId } = req.params;
    const { days = 30 } = req.query;

    const { startDate } = getDateRange(parseInt(days));

    const { data: priceHistory, error } = await supabase
      .from('price_history')
      .select(`
        price,
        recorded_at,
        platform_id,
        platforms (name)
      `)
      .eq('product_id', productId)
      .gte('recorded_at', startDate)
      .order('recorded_at', { ascending: true });

    if (error) throw error;

    const formattedHistory = priceHistory.map(p => ({
      price: parseFloat(p.price),
      date: p.recorded_at,
      platform: p.platforms.name
    }));

    // Calculate trend
    let trend = 'STABLE';
    if (formattedHistory.length >= 2) {
      const firstPrice = formattedHistory[0].price;
      const lastPrice = formattedHistory[formattedHistory.length - 1].price;
      const change = ((lastPrice - firstPrice) / firstPrice) * 100;

      if (change > 5) trend = 'INCREASING';
      else if (change < -5) trend = 'DECREASING';
    }

    res.json({
      success: true,
      data: {
        trend,
        history: formattedHistory,
        dataPoints: formattedHistory.length
      }
    });
  } catch (error) {
    console.error('Get price trend error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  predictBuyOrWait,
  getPriceTrend
};