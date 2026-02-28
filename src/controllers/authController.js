const { supabaseAdmin } = require('../config/supabase');
const crypto = require('crypto');

// Simple hash function (for demo only - not production-ready)
const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

// Generate simple token
const generateToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Simple Sign Up (No email verification)
 */
const signUp = async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Check if user already exists
    const { data: existingUser } = await supabaseAdmin
      .from('users')
      .select('email')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }

    // Create user with hashed password
    const userId = crypto.randomUUID();
    const token = generateToken();

    const { data, error } = await supabaseAdmin
      .from('users')
      .insert({
        id: userId,
        email: email,
        full_name: fullName || null,
        password_hash: hashPassword(password),
        auth_token: token
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: data.id,
          email: data.email,
          full_name: data.full_name
        },
        token: token
      },
      message: 'User registered successfully'
    });
  } catch (error) {
    console.error('Sign up error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Simple Sign In
 */
const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Find user
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)
      .eq('password_hash', hashPassword(password))
      .single();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    // Generate new token
    const token = generateToken();

    // Update token
    await supabaseAdmin
      .from('users')
      .update({ auth_token: token })
      .eq('id', user.id);

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name
        },
        token: token
      },
      message: 'Logged in successfully'
    });
  } catch (error) {
    console.error('Sign in error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Sign Out
 */
const signOut = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (userId) {
      // Clear token
      await supabaseAdmin
        .from('users')
        .update({ auth_token: null })
        .eq('id', userId);
    }

    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Sign out error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

/**
 * Get Current User
 */
const getCurrentUser = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No authorization token provided'
      });
    }

    const token = authHeader.split(' ')[1];

    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('id, email, full_name, created_at')
      .eq('auth_token', token)
      .single();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Dummy functions for compatibility
const refreshToken = (req, res) => {
  res.status(501).json({ success: false, error: 'Not implemented for simple auth' });
};

const forgotPassword = (req, res) => {
  res.status(501).json({ success: false, error: 'Not implemented for simple auth' });
};

const updatePassword = (req, res) => {
  res.status(501).json({ success: false, error: 'Not implemented for simple auth' });
};

const verifyEmail = (req, res) => {
  res.status(501).json({ success: false, error: 'Not implemented for simple auth' });
};

const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    await supabaseAdmin.from('users').delete().eq('id', userId);
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  signUp,
  signIn,
  signOut,
  refreshToken,
  forgotPassword,
  updatePassword,
  verifyEmail,
  getCurrentUser,
  deleteAccount
};