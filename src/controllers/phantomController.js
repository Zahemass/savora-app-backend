const { supabase } = require('../config/supabase');
const { optimizeCart } = require('../utils/helpers');

/**
 * Optimize cart - Find best platform for each product
 */
const optimizeCartController = async (req, res) => {
  try {
    const { products } = req.body;

    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an array of product IDs'
      });
    }

    // Fetch products with prices
    const { data: productData, error: productError } = await supabase
      .from('products')
      .select('*')
      .in('id', products);

    if (productError) throw productError;

    // Get prices for each product
    const productsWithPrices = await Promise.all(
      productData.map(async (product) => {
        const { data: prices } = await supabase
          .from('product_prices')
          .select(`
            price,
            platform_id,
            platforms (name, logo_url)
          `)
          .eq('product_id', product.id)
          .eq('in_stock', true);

        const formattedPrices = prices?.map(p => ({
          price: parseFloat(p.price),
          platform_id: p.platform_id,
          platform_name: p.platforms.name,
          platform_logo: p.platforms.logo_url
        }));

        return {
          ...product,
          prices: formattedPrices || []
        };
      })
    );

    // Optimize cart
    const optimizedResult = optimizeCart(productsWithPrices);

    res.json({
      success: true,
      data: optimizedResult
    });
  } catch (error) {
    console.error('Optimize cart error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get platform distribution for cart
 */
const getCartPlatformDistribution = async (req, res) => {
  try {
    const { products } = req.body;

    if (!products || !Array.isArray(products)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an array of product IDs'
      });
    }

    // Get lowest price platform for each product
    const platformCounts = {};
    const platformTotals = {};

    for (const productId of products) {
      const { data: prices } = await supabase
        .from('product_prices')
        .select(`
          price,
          platforms (name)
        `)
        .eq('product_id', productId)
        .eq('in_stock', true)
        .order('price', { ascending: true })
        .limit(1);

      if (prices && prices.length > 0) {
        const platformName = prices[0].platforms.name;
        const price = parseFloat(prices[0].price);

        platformCounts[platformName] = (platformCounts[platformName] || 0) + 1;
        platformTotals[platformName] = (platformTotals[platformName] || 0) + price;
      }
    }

    const distribution = Object.entries(platformCounts).map(([platform, count]) => ({
      platform,
      productCount: count,
      totalAmount: platformTotals[platform].toFixed(2),
      percentage: ((count / products.length) * 100).toFixed(2)
    }));

    res.json({
      success: true,
      data: distribution
    });
  } catch (error) {
    console.error('Get cart platform distribution error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  optimizeCartController,
  getCartPlatformDistribution
};