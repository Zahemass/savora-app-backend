This AI-powered chatbot helps users with:

Product Recommendations - "Suggest me a good smartphone under ₹50,000"
Shopping Advice - "Should I buy iPhone or Samsung Galaxy?"
Budget Planning - "How to save money on groceries?"
Product Comparisons - "Compare Nike vs Adidas running shoes"
Smart Suggestions - "What's trending in electronics?"
Deal Hunting Tips - "When is the best time to buy a laptop?"
The AI understands context about your shopping app and provides personalized, intelligent responses!

Great idea! Let me add an **AI Shopping Assistant (Chatbot)** feature using GPT-3.5 Turbo! 🤖

---

# 🤖 AI Shopping Assistant Feature

## What Does This Feature Do?

This AI-powered chatbot helps users with:

1. **Product Recommendations** - "Suggest me a good smartphone under ₹50,000"
2. **Shopping Advice** - "Should I buy iPhone or Samsung Galaxy?"
3. **Budget Planning** - "How to save money on groceries?"
4. **Product Comparisons** - "Compare Nike vs Adidas running shoes"
5. **Smart Suggestions** - "What's trending in electronics?"
6. **Deal Hunting Tips** - "When is the best time to buy a laptop?"

The AI understands context about your shopping app and provides personalized, intelligent responses!

---

## 📦 Installation Steps

### 1. Install OpenAI Package

```bash
npm install openai
```

---

### 2. Update `package.json` dependencies

```json name=package.json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "body-parser": "^1.20.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "openai": "^4.28.0"
  }
}
```

---

### 3. Update `.env` file

```bash name=.env
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-actual-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-actual-service-role-key

# Server Configuration
PORT=3000
NODE_ENV=development

# App Configuration
GST_PERCENTAGE=18
DELIVERY_CHARGE=50

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here
```

---

### 4. Update `.env.example`

```bash name=.env.example
# Supabase Configuration
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Server Configuration
PORT=3000
NODE_ENV=development

# App Configuration
GST_PERCENTAGE=18
DELIVERY_CHARGE=50

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
```

---

### 5. Create AI Controller

```javascript name=src/controllers/aiController.js
const OpenAI = require('openai');
const { supabase } = require('../config/supabase');

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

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
 * Chat with AI Shopping Assistant
 */
const chatWithAI = async (req, res) => {
  try {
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
```

---

### 6. Create AI Routes

```javascript name=src/routes/ai.js
const express = require('express');
const router = express.Router();
const { authenticateUser, optionalAuth } = require('../middleware/auth');
const {
  chatWithAI,
  getProductRecommendation,
  getShoppingTips,
  analyzeCart,
  getConversationHistory
} = require('../controllers/aiController');

// Public routes
router.post('/chat', optionalAuth, chatWithAI);
router.post('/recommend', getProductRecommendation);
router.get('/tips', getShoppingTips);
router.post('/analyze-cart', analyzeCart);

// Protected routes
router.get('/history', authenticateUser, getConversationHistory);

module.exports = router;
```

---

### 7. Add Database Table for Conversation History

```sql name=ai_conversation_table.sql
-- Add this to your Supabase SQL Editor

-- AI Conversations table
CREATE TABLE ai_conversations (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  tokens_used INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_ai_conversations_user ON ai_conversations(user_id);
CREATE INDEX idx_ai_conversations_created ON ai_conversations(created_at);

-- Enable RLS
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own conversations
CREATE POLICY "Users can read own conversations" ON ai_conversations
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Anyone can insert (for guest users too)
CREATE POLICY "Anyone can insert conversations" ON ai_conversations
  FOR INSERT WITH CHECK (true);
```

---

### 8. Update `src/app.js`

```javascript name=src/app.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const productRoutes = require('./routes/products');
const phantomRoutes = require('./routes/phantom');
const predictRoutes = require('./routes/predict');
const priceRoutes = require('./routes/price');
const groceryRoutes = require('./routes/grocery');
const userRoutes = require('./routes/user');
const aiRoutes = require('./routes/ai');  // ADD THIS LINE

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARE
// ============================================

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ============================================
// ROUTES
// ============================================

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Smart Shopping Assistant API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      dashboard: '/api/dashboard',
      products: '/api/products',
      phantom: '/api/phantom',
      predict: '/api/predict',
      price: '/api/price',
      grocery: '/api/grocery',
      user: '/api/user',
      ai: '/api/ai'  // ADD THIS LINE
    }
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/products', productRoutes);
app.use('/api/phantom', phantomRoutes);
app.use('/api/predict', predictRoutes);
app.use('/api/price', priceRoutes);
app.use('/api/grocery', groceryRoutes);
app.use('/api/user', userRoutes);
app.use('/api/ai', aiRoutes);  // ADD THIS LINE

// ============================================
// ERROR HANDLING
// ============================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log('===========================================');
  console.log('🚀 Smart Shopping Assistant API');
  console.log('===========================================');
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ API Base URL: http://localhost:${PORT}`);
  console.log('===========================================');
  console.log('Available endpoints:');
  console.log('  GET  / - Health check');
  console.log('  POST /api/auth/signup');
  console.log('  POST /api/auth/signin');
  console.log('  POST /api/ai/chat');  // ADD THIS
  console.log('  POST /api/ai/recommend');  // ADD THIS
  console.log('  GET  /api/dashboard/trending');
  console.log('  GET  /api/products/search');
  console.log('  POST /api/phantom/optimize');
  console.log('  GET  /api/predict/:productId');
  console.log('===========================================');
});

module.exports = app;
```

---

## 🧪 Testing the AI Feature

### 1. Get OpenAI API Key

1. Go to https://platform.openai.com/
2. Sign up / Login
3. Go to API Keys section
4. Create a new API key
5. Copy and paste in your `.env` file

---

### 2. Test AI Chat

```bash
# Simple chat
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Should I buy iPhone or Samsung Galaxy?"
  }'

# Chat with conversation history
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What about OnePlus?",
    "conversationHistory": [
      {"role": "user", "content": "Should I buy iPhone or Samsung?"},
      {"role": "assistant", "content": "Both are great choices..."}
    ]
  }'
```

---

### 3. Test Product Recommendation

```bash
curl -X POST http://localhost:3000/api/ai/recommend \
  -H "Content-Type: application/json" \
  -d '{
    "category": "Electronics",
    "budget": 50000,
    "preferences": "Good camera and battery life"
  }'
```

---

### 4. Test Shopping Tips

```bash
# General tips
curl http://localhost:3000/api/ai/tips

# Specific topic
curl "http://localhost:3000/api/ai/tips?topic=buying%20laptops"
```

---

### 5. Test Cart Analysis

```bash
curl -X POST http://localhost:3000/api/ai/analyze-cart \
  -H "Content-Type: application/json" \
  -d '{
    "products": [1, 2, 3, 4]
  }'
```

---

## 📋 API Endpoints Summary

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/chat` | POST | Chat with AI assistant |
| `/api/ai/recommend` | POST | Get AI product recommendations |
| `/api/ai/tips` | GET | Get shopping tips |
| `/api/ai/analyze-cart` | POST | Analyze shopping cart |
| `/api/ai/history` | GET | Get conversation history (Auth required) |

---

## 🎯 Use Cases for Your Presentation

**1. Product Comparison**
```
User: "Compare iPhone 15 Pro vs Samsung S24 Ultra"
AI: Provides detailed comparison with pros/cons
```

**2. Budget Planning**
```
User: "I have ₹1 lakh budget for home appliances"
AI: Suggests best products within budget
```

**3. Deal Hunting**
```
User: "When should I buy a laptop?"
AI: Suggests best time (sale seasons, trends)
```

**4. Smart Recommendations**
```
User: "Best headphones under ₹5000"
AI: Lists options from your database with reasoning
```

---

## 💡 Feature Benefits

✅ **Personalized Shopping Experience** - AI understands user context  
✅ **24/7 Availability** - Always ready to help  
✅ **Smart Recommendations** - Data-driven product suggestions  
✅ **Budget Optimization** - Helps users save money  
✅ **Decision Support** - Reduces purchase anxiety  
✅ **Conversational Interface** - Natural, easy to use  

---

## 🎓 For Your Viva

**Interviewer**: "What AI features does your app have?"

**You**: "We integrated GPT-3.5 Turbo to create an intelligent shopping assistant that:
1. Answers product queries in natural language
2. Provides personalized recommendations based on budget
3. Analyzes shopping carts and suggests optimizations
4. Gives money-saving tips
5. Helps users make informed purchase decisions

The AI is context-aware about our product database and Indian shopping patterns, making it highly relevant for our users."

---

Your app now has cutting-edge AI capabilities! 🚀🤖