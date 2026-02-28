const { supabase } = require('../config/supabase');
const { formatProductWithPrice } = require('../utils/helpers');

/**
 * Search products
 */
const searchProducts = async (req, res) => {
  try {
    const { q, category, minPrice, maxPrice, limit = 20 } = req.query;

    let query = supabase
      .from('products')
      .select('*');

    // Search by name
    if (q) {
      query = query.ilike('name', `%${q}%`);
    }

    // Filter by category
    if (category) {
      query = query.eq('category', category);
    }

    query = query.limit(parseInt(limit));

    const { data: products, error } = await query;

    if (error) throw error;

    // Get prices for each product
    const productsWithPrices = await Promise.all(
      products.map(async (product) => {
        const { data: prices } = await supabase
          .from('product_prices')
          .select(`
            price,
            original_price,
            discount_percentage,
            platform_id,
            in_stock,
            product_url,
            platforms (name, logo_url)
          `)
          .eq('product_id', product.id);

        let formattedPrices = prices?.map(p => ({
          price: parseFloat(p.price),
          originalPrice: p.original_price ? parseFloat(p.original_price) : null,
          discount: p.discount_percentage,
          platform_id: p.platform_id,
          platform_name: p.platforms.name,
          platform_logo: p.platforms.logo_url,
          in_stock: p.in_stock,
          url: p.product_url
        }));

        // Apply price filters
        if (minPrice) {
          formattedPrices = formattedPrices.filter(p => p.price >= parseFloat(minPrice));
        }
        if (maxPrice) {
          formattedPrices = formattedPrices.filter(p => p.price <= parseFloat(maxPrice));
        }

        return formatProductWithPrice(product, formattedPrices);
      })
    );

    // Filter out products with no prices after filtering
    const filteredProducts = productsWithPrices.filter(p => 
      p.allPrices && p.allPrices.length > 0
    );

    // Log search if user is authenticated
    if (req.user && q) {
      const productIds = filteredProducts.map(p => p.id);
      if (productIds.length > 0) {
        await supabase
          .from('user_search_history')
          .insert(
            productIds.slice(0, 5).map(id => ({
              user_id: req.user.id,
              product_id: id
            }))
          );
      }
    }

    res.json({
      success: true,
      data: filteredProducts,
      count: filteredProducts.length
    });
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get product by ID with price comparison
 */
const getProductComparison = async (req, res) => {
  try {
    const { id } = req.params;

    // Get product details
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (productError) throw productError;

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      });
    }

    // Get all prices from different platforms
    const { data: prices, error: pricesError } = await supabase
      .from('product_prices')
      .select(`
        price,
        original_price,
        discount_percentage,
        platform_id,
        in_stock,
        product_url,
        last_updated,
        platforms (name, logo_url, website)
      `)
      .eq('product_id', id)
      .order('price', { ascending: true });

    if (pricesError) throw pricesError;

    const formattedPrices = prices.map(p => ({
      price: parseFloat(p.price),
      originalPrice: p.original_price ? parseFloat(p.original_price) : null,
      discount: p.discount_percentage,
      platform: {
        id: p.platform_id,
        name: p.platforms.name,
        logo: p.platforms.logo_url,
        website: p.platforms.website
      },
      inStock: p.in_stock,
      productUrl: p.product_url,
      lastUpdated: p.last_updated
    }));

    const lowestPrice = formattedPrices.length > 0 ? formattedPrices[0] : null;
    const highestPrice = formattedPrices.length > 0 
      ? formattedPrices[formattedPrices.length - 1] 
      : null;

    const savingsAmount = lowestPrice && highestPrice
      ? (highestPrice.price - lowestPrice.price).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: {
        product,
        comparison: {
          lowestPrice,
          highestPrice,
          savingsAmount,
          totalPlatforms: formattedPrices.length,
          allPrices: formattedPrices
        }
      }
    });
  } catch (error) {
    console.error('Get product comparison error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get all categories
 */
const getCategories = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('category')
      .order('category');

    if (error) throw error;

    // Get unique categories
    const categories = [...new Set(data.map(p => p.category))];

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  searchProducts,
  getProductComparison,
  getCategories
};