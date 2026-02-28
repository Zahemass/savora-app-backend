const { supabase } = require('../config/supabase');

/**
 * Get all grocery categories
 */
const getGroceryCategories = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('grocery_items')
      .select('category')
      .order('category');

    if (error) throw error;

    const categories = [...new Set(data.map(item => item.category))];

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Get grocery categories error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get grocery items by category
 */
const getGroceryItemsByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    let query = supabase
      .from('grocery_items')
      .select('*')
      .order('name');

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data, error } = await query;

    if (error) throw error;

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Get grocery items error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Save user grocery plan
 */
const saveGroceryPlan = async (req, res) => {
  try {
    const { items } = req.body;
    const userId = req.user.id;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide grocery items'
      });
    }

    // Delete existing plan
    await supabase
      .from('user_grocery_plans')
      .delete()
      .eq('user_id', userId);

    // Insert new plan
    const planItems = items.map(item => ({
      user_id: userId,
      grocery_item_id: item.grocery_item_id,
      quantity: item.quantity,
      estimated_price: item.estimated_price
    }));

    const { data, error } = await supabase
      .from('user_grocery_plans')
      .insert(planItems)
      .select();

    if (error) throw error;

    res.json({
      success: true,
      data,
      message: 'Grocery plan saved successfully'
    });
  } catch (error) {
    console.error('Save grocery plan error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get user grocery plan
 */
const getUserGroceryPlan = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from('user_grocery_plans')
      .select(`
        id,
        quantity,
        estimated_price,
        grocery_items (
          id,
          name,
          category,
          unit,
          avg_price,
          image_url
        )
      `)
      .eq('user_id', userId);

    if (error) throw error;

    const formattedData = data.map(item => ({
      id: item.id,
      groceryItem: item.grocery_items,
      quantity: parseFloat(item.quantity),
      estimatedPrice: parseFloat(item.estimated_price)
    }));

    const totalCost = formattedData.reduce((sum, item) => 
      sum + item.estimatedPrice, 0
    );

    res.json({
      success: true,
      data: {
        items: formattedData,
        totalCost: totalCost.toFixed(2),
        itemCount: formattedData.length
      }
    });
  } catch (error) {
    console.error('Get user grocery plan error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Calculate grocery total based on family size
 */
const calculateGroceryPlan = async (req, res) => {
  try {
    const { familySize, budget, groceryCycle } = req.body;

    if (!familySize || !budget) {
      return res.status(400).json({
        success: false,
        error: 'Please provide family size and budget'
      });
    }

    const cycle = groceryCycle || 'monthly'; // weekly, monthly
    const multiplier = cycle === 'weekly' ? 0.25 : 1;

    // Get all grocery items
    const { data: groceryItems, error } = await supabase
      .from('grocery_items')
      .select('*');

    if (error) throw error;

    // Calculate suggested quantities based on family size
    const suggestions = groceryItems.map(item => {
      let baseQuantity = 0;

      switch (item.category) {
        case 'Staples':
          baseQuantity = familySize * 5 * multiplier; // 5kg per person
          break;
        case 'Dairy':
          baseQuantity = familySize * 2 * multiplier; // 2L per person
          break;
        case 'Vegetables':
          baseQuantity = familySize * 3 * multiplier; // 3kg per person
          break;
        case 'Fruits':
          baseQuantity = familySize * 2 * multiplier; // 2kg per person
          break;
        case 'Snacks':
          baseQuantity = familySize * 1 * multiplier; // 1kg per person
          break;
        case 'Beverages':
          baseQuantity = familySize * 1.5 * multiplier; // 1.5L per person
          break;
        default:
          baseQuantity = familySize * 1 * multiplier;
      }

      const estimatedPrice = baseQuantity * (item.avg_price || 0);

      return {
        ...item,
        suggestedQuantity: baseQuantity.toFixed(2),
        estimatedPrice: estimatedPrice.toFixed(2)
      };
    });

    // Calculate total
    const totalEstimated = suggestions.reduce((sum, item) => 
      sum + parseFloat(item.estimatedPrice), 0
    );

    const withinBudget = totalEstimated <= parseFloat(budget);

    res.json({
      success: true,
      data: {
        suggestions,
        summary: {
          totalEstimated: totalEstimated.toFixed(2),
          budget: parseFloat(budget).toFixed(2),
          withinBudget,
          difference: (parseFloat(budget) - totalEstimated).toFixed(2),
          familySize,
          groceryCycle: cycle
        }
      }
    });
  } catch (error) {
    console.error('Calculate grocery plan error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  getGroceryCategories,
  getGroceryItemsByCategory,
  saveGroceryPlan,
  getUserGroceryPlan,
  calculateGroceryPlan
};