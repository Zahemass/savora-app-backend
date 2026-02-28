const { supabase } = require('../config/supabase');

// Check if OpenAI API key exists
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

let openai = null;

// Only initialize OpenAI if API key is present
if (OPENAI_API_KEY && OPENAI_API_KEY !== 'your_openai_api_key_here') {
  try {
    const OpenAI = require('openai');
    openai = new OpenAI({
      apiKey: OPENAI_API_KEY
    });
    console.log('✅ OpenAI initialized successfully');
  } catch (error) {
    console.warn('⚠️  OpenAI package not found or failed to initialize:', error.message);
  }
} else {
  console.warn('⚠️  OpenAI API key not configured. AI features will be disabled.');
}

// System prompt that gives context to the AI
const SYSTEM_PROMPT = `You are an intelligent shopping assistant for a price comparison and shopping app called "Smart Shopping Assistant". 

Your role is to help users:
- Find the best deals and save money
- Make smart purchasing decisions
- Compare products across different platforms (Amazon, Flipkart, Snapdeal, Myntra, Croma)
- Plan their shopping budget
- Get product recommendations
- Understand when to buy or wait for better deals

You have access to product information across multiple categories:
- Electronics (phones, laptops, watches, headphones, etc.)
- Home Appliances (AC, washing machine, refrigerator, etc.)
- Fashion (shoes, clothes, accessories)
- Books
- Sports & Fitness
- Groceries

Key features of our app:
1. Price Comparison - Compare prices across platforms
2. Phantom Deal Optimizer - Find cheapest platform for each item in cart
3. Future Matchmaker - Predict if user should buy now or wait
4. Final Price Estimator - Calculate exact price with GST and delivery
5. Grocery Planning - Smart grocery planning based on family size and budget

Guidelines:
- Be helpful, friendly, and concise
- Focus on saving money and smart shopping
- Give practical advice
- When suggesting products, mention price ranges in Indian Rupees (₹)
- Consider Indian festivals and sale seasons (Diwali, Amazon Great Indian Festival, etc.)
- Always encourage users to compare prices using the app
- Be honest if you don't have specific information

Respond in a conversational, helpful tone.`;

/**
 * Check if OpenAI is available
 */
const checkOpenAI = (res) => {
  if (!openai) {
    return res.status(503).json({
      success: false,
      error: 'AI service is not configured. Please add OPENAI_API_KEY to your environment variables.',
      hint: 'Get your API key from https://platform.openai.com/'
    });
  }
  return null;
};

/**
 * Chat with AI Shopping Assistant
 */
const chatWithAI = async (req, res) => {
  try {
    const checkResult = checkOpenAI(res);
    if (checkResult) return checkResult;

    const { message, conversationHistory } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    // Build conversation messages
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT }
    ];

    // Add conversation history if provided (for context)
    if (conversationHistory && Array.isArray(conversationHistory)) {
      // Limit to last 10 messages to avoid token limits
      const recentHistory = conversationHistory.slice(-10);
      messages.push(...recentHistory);
    }

    // Add current user message
    messages.push({ role: 'user', content: message });

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages,
      max_tokens: 500,
      temperature: 0.7,
      top_p: 1,
      frequency_penalty: 0.5,
      presence_penalty: 0.5
    });

    const aiResponse = completion.choices[0].message.content;

    // Save conversation to database if user is authenticated
    if (req.user) {
      await supabase
        .from('ai_conversations')
        .insert({
          user_id: req.user.id,
          user_message: message,
          ai_response: aiResponse,
          tokens_used: completion.usage.total_tokens
        });
    }

    res.json({
      success: true,
      data: {
        response: aiResponse,
        tokensUsed: completion.usage.total_tokens,
        conversationId: completion.id
      }
    });
  } catch (error) {
    console.error('AI Chat error:', error);
    
    if (error.status === 401) {
      return res.status(500).json({
        success: false,
        error: 'OpenAI API key is invalid or missing'
      });
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get AI response'
    });
  }
};

/**
 * Get product recommendation using AI
 */
const getProductRecommendation = async (req, res) => {
  try {
    const checkResult = checkOpenAI(res);
    if (checkResult) return checkResult;

    const { category, budget, preferences } = req.body;

    if (!category || !budget) {
      return res.status(400).json({
        success: false,
        error: 'Category and budget are required'
      });
    }

    // Fetch products from database in the category
    const { data: products, error } = await supabase
      .from('products')
      .select(`
        *,
        product_prices (
          price,
          platforms (name)
        )
      `)
      .eq('category', category)
      .limit(10);

    if (error) throw error;

    // Create a prompt with product data
    const productsList = products.map(p => {
      const lowestPrice = p.product_prices?.length > 0 
        ? Math.min(...p.product_prices.map(pp => pp.price))
        : 'N/A';
      return `${p.name} by ${p.brand} - ₹${lowestPrice}`;
    }).join('\n');

    const prompt = `User wants to buy a product in ${category} category with a budget of ₹${budget}.
${preferences ? `User preferences: ${preferences}` : ''}

Available products in our database:
${productsList}

Based on the budget and preferences, recommend the best products and explain why. Consider value for money, brand reputation, and features. Keep response concise (max 200 words).`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      max_tokens: 400,
      temperature: 0.7
    });

    const recommendation = completion.choices[0].message.content;

    res.json({
      success: true,
      data: {
        recommendation,
        availableProducts: products.length,
        category,
        budget
      }
    });
  } catch (error) {
    console.error('Product recommendation error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get shopping tips using AI
 */
const getShoppingTips = async (req, res) => {
  try {
    const checkResult = checkOpenAI(res);
    if (checkResult) return checkResult;

    const { topic } = req.query;

    const prompt = topic 
      ? `Give me 5 practical shopping tips about: ${topic}. Focus on saving money and smart shopping in India.`
      : `Give me 5 general smart shopping tips to save money when shopping online in India. Include tips about timing, comparing prices, and avoiding impulse buying.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      max_tokens: 300,
      temperature: 0.8
    });

    const tips = completion.choices[0].message.content;

    res.json({
      success: true,
      data: {
        tips,
        topic: topic || 'General Shopping'
      }
    });
  } catch (error) {
    console.error('Shopping tips error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Analyze user's shopping cart and give suggestions
 */
const analyzeCart = async (req, res) => {
  try {
    const checkResult = checkOpenAI(res);
    if (checkResult) return checkResult;

    const { products } = req.body;

    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Products array is required'
      });
    }

    // Fetch product details
    const { data: productDetails, error } = await supabase
      .from('products')
      .select(`
        *,
        product_prices (
          price,
          platforms (name)
        )
      `)
      .in('id', products);

    if (error) throw error;

    const cartItems = productDetails.map(p => {
      const lowestPrice = p.product_prices?.length > 0 
        ? Math.min(...p.product_prices.map(pp => pp.price))
        : 0;
      return `${p.name} (${p.category}) - ₹${lowestPrice}`;
    }).join('\n');

    const totalValue = productDetails.reduce((sum, p) => {
      const lowestPrice = p.product_prices?.length > 0 
        ? Math.min(...p.product_prices.map(pp => pp.price))
        : 0;
      return sum + lowestPrice;
    }, 0);

    const prompt = `Analyze this shopping cart and provide insights:

Cart Items:
${cartItems}

Total Cart Value: ₹${totalValue}

Provide:
1. Overall assessment (good purchases, any concerns?)
2. Money-saving suggestions
3. Are there any unnecessary items?
4. Best time to buy these items
5. Any alternative product suggestions

Keep response concise and actionable (max 250 words).`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt }
      ],
      max_tokens: 450,
      temperature: 0.7
    });

    const analysis = completion.choices[0].message.content;

    res.json({
      success: true,
      data: {
        analysis,
        cartValue: totalValue,
        itemCount: productDetails.length
      }
    });
  } catch (error) {
    console.error('Cart analysis error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get conversation history for authenticated user
 */
const getConversationHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 20;

    const { data, error } = await supabase
      .from('ai_conversations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    res.json({
      success: true,
      data: data.reverse() // Oldest first for conversation flow
    });
  } catch (error) {
    console.error('Get conversation history error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

module.exports = {
  chatWithAI,
  getProductRecommendation,
  getShoppingTips,
  analyzeCart,
  getConversationHistory
};