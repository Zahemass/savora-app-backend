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