const User = require('../models/User');
const { createClerkClient } = require('@clerk/clerk-sdk-node');

// Initialize Clerk client
let clerkClient = null;
let isClerkEnabled = false;

if (process.env.CLERK_SECRET_KEY) {
  try {
    clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
    isClerkEnabled = true;
    console.log('✅ Clerk client initialized for adminAuth middleware');
  } catch (error) {
    console.warn('⚠️ Clerk SDK initialization failed in adminAuth:', error.message);
  }
}

const adminAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No valid token provided.'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Check if it's a demo admin token (for development) - FIRST PRIORITY
    if (token.startsWith('demo_admin_token_')) {
      req.user = {
        _id: 'demo_admin_id',
        email: 'admin@cinema.com',
        fullName: 'Cinema Administrator',
        role: 'admin',
        isActive: true
      };
      return next();
    }
    
    // If not demo token, try Clerk authentication
    if (!isClerkEnabled || !clerkClient) {
      return res.status(500).json({
        success: false,
        message: 'Clerk authentication is not configured.'
      });
    }

    try {
      // Verify Clerk JWT token
      const payload = await clerkClient.verifyToken(token, {
        clockSkewInMs: 300000 // Allow 5 minutes clock skew
      });
      
      // Get user from database using Clerk ID
      const clerkUserId = payload.sub;
      const user = await User.findOne({ clerkId: clerkUserId });
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found in database.'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account has been deactivated.'
        });
      }

      if (user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin privileges required.'
        });
      }

      req.user = user;
      next();
    } catch (clerkError) {
      console.error('Clerk verification failed:', clerkError.message);
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired Clerk token.'
      });
    }
  } catch (error) {
    console.error('Admin auth error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during authentication.'
    });
  }
};

module.exports = { adminAuth };
