const { supabase } = require('../config/supabase');
const { formatProductWithPrice } = require('../utils/helpers');

/**
 * Get trending products (most searched)
 */
const getTrendingProducts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Get most searched products in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: searchData, error: searchError } = await supabase
      .from('user_search_history')
      .select('product_id')
      .gte('searched_at', sevenDaysAgo.toISOString());

    if (searchError) throw searchError;

    // Count product searches
    const productCounts = {};
    searchData.forEach(item => {
      productCounts[item.product_id] = (productCounts[item.product_id] || 0) + 1;
    });

    // Sort by count
    const trendingIds = Object.entries(productCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id]) => parseInt(id));

    if (trendingIds.length === 0) {
      // If no search history, return random products
      const { data: randomProducts, error: randomError } = await supabase
        .from('products')
        .select('*')
        .limit(limit);

      if (randomError) throw randomError;
      
      const productsWithPrices = await Promise.all(
        randomProducts.map(async (product) => {
          const { data: prices } = await supabase
            .from('product_prices')
            .select(`
              price,
              platform_id,
              platforms (name)
            `)
            .eq('product_id', product.id);

          const formattedPrices = prices?.map(p => ({
            ...p,
            platform_name: p.platforms.name
          }));

          return formatProductWithPrice(product, formattedPrices);
        })
      );

      return res.json({
        success: true,
        data: productsWithPrices,
        message: 'Random products (no search history yet)'
      });
    }

    // Fetch trending products details
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .in('id', trendingIds);

    if (productsError) throw productsError;

    // Get prices for each product
    const productsWithPrices = await Promise.all(
      products.map(async (product) => {
        const { data: prices } = await supabase
          .from('product_prices')
          .select(`
            price,
            platform_id,
            platforms (name)
          `)
          .eq('product_id', product.id);

        const formattedPrices = prices?.map(p => ({
          ...p,
          platform_name: p.platforms.name
        }));

        return formatProductWithPrice(product, formattedPrices);
      })
    );

    res.json({
      success: true,
      data: productsWithPrices
    });
  } catch (error) {
    console.error('Get trending products error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get recent price updates
 */
const getPriceUpdates = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const { data, error } = await supabase
      .from('product_prices')
      .select(`
        id,
        price,
        original_price,
        discount_percentage,
        last_updated,
        product_id,
        products (id, name, image_url, category),
        platform_id,
        platforms (name)
      `)
      .order('last_updated', { ascending: false })
      .limit(limit);

    if (error) throw error;

    const formattedData = data.map(item => ({
      id: item.id,
      productId: item.product_id,
      productName: item.products.name,
      productImage: item.products.image_url,
      category: item.products.category,
      platform: item.platforms.name,
      currentPrice: parseFloat(item.price),
      originalPrice: item.original_price ? parseFloat(item.original_price) : null,
      discount: item.discount_percentage,
      updatedAt: item.last_updated
    }));

    res.json({
      success: true,
      data: formattedData
    });
  } catch (error) {
    console.error('Get price updates error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get dashboard summary
 */
const getDashboardSummary = async (req, res) => {
  try {
    // Count total products
    const { count: productCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    // Count total platforms
    const { count: platformCount } = await supabase
      .from('platforms')
      .select('*', { count: 'exact', head: true });

    // Get average discount
    const { data: priceData } = await supabase
      .from('product_prices')
      .select('discount_percentage')
      .gt('discount_percentage', 0);

    const avgDiscount = priceData && priceData.length > 0
      ? (priceData.reduce((sum, p) => sum + p.discount_percentage, 0) / priceData.length).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: {
        totalProducts: productCount || 0,
        totalPlatforms: platformCount || 0,
        averageDiscount: avgDiscount,
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Get dashboard summary error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getTrendingProducts,
  getPriceUpdates,
  getDashboardSummary
};