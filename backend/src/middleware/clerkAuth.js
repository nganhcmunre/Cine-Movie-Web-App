const User = require('../models/User');
const { createClerkClient } = require('@clerk/clerk-sdk-node');

// Initialize Clerk client
let clerkClient = null;
let isClerkEnabled = false;

if (process.env.CLERK_SECRET_KEY) {
  try {
    clerkClient = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
    isClerkEnabled = true;
    console.log('✅ Clerk authentication enabled with secret key:', process.env.CLERK_SECRET_KEY.substring(0, 15) + '...');
  } catch (error) {
    console.warn('⚠️ Clerk SDK initialization failed:', error.message);
    console.warn('⚠️ Make sure @clerk/clerk-sdk-node is installed');
  }
} else {
  console.warn('⚠️ CLERK_SECRET_KEY not configured - Clerk authentication disabled');
}

const clerkAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No valid token provided.'
      });
    }

    const token = authHeader.substring(7);
    
    // Check if it's a demo token for development - FIRST PRIORITY
    if (token.startsWith('demo_user_token_') || token.startsWith('demo_admin_token_')) {
      req.user = {
        _id: 'demo_admin_id',
        email: 'admin@cinema.com',
        fullName: 'Cinema Administrator',
        role: 'admin',
        isActive: true
      };
      return next();
    }
    
    // Check if token is not a valid JWT format (3 parts separated by dots)
    const tokenParts = token.split('.');
    if (tokenParts.length !== 3) {
      return res.status(401).json({
        success: false,
        message: 'Invalid JWT token format. Please login again.',
        error: 'JWT must consist of three parts separated by dots'
      });
    }
    
    // Check if Clerk is enabled for real tokens
    if (!isClerkEnabled || !clerkClient) {
      console.error('❌ Clerk is not enabled!');
      return res.status(503).json({
        success: false,
        message: 'Clerk authentication is not configured. Please use traditional login or contact administrator.'
      });
    }
    
    let clerkUserId;
    try {
      console.log('⏳ Verifying token with Clerk...');
      // Verify session token with clock skew tolerance (5 minutes = 300000ms)
      const payload = await clerkClient.verifyToken(token, {
        clockSkewInMs: 300000 // Allow 5 minutes clock skew
      });
      clerkUserId = payload.sub;
      
      console.log('✅ Clerk token verified successfully!');
      console.log('👤 User ID:', clerkUserId);
    } catch (error) {
      console.error('❌ Clerk token verification FAILED!');
      console.error('Error type:', error.constructor.name);
      console.error('Error message:', error.message);
      if (error.message.includes('nbf') || error.message.includes('not before')) {
        console.error('⏰ Clock skew detected - token timing issue');
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid Clerk token. Please login again.',
        error: error.message
      });
    }

    const clerkUser = await clerkClient.users.getUser(clerkUserId);
    if (!clerkUser) {
      return res.status(401).json({
        success: false,
        message: 'User not found in Clerk.'
      });
    }

    let user = await User.findByClerkId(clerkUserId);

    if (!user) {
      const email = clerkUser.emailAddresses.find(e => e.id === clerkUser.primaryEmailAddressId)?.emailAddress;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email not found in Clerk user.'
        });
      }

      user = new User({
        clerkId: clerkUserId,
        fullName: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
        email: email.toLowerCase(),
        phone: clerkUser.primaryPhoneNumber?.phoneNumber || '',
        isEmailVerified: true,
        isActive: true,
        role: 'user',
        username: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Generate unique username
        password: 'clerk_user_password' // Required by schema
      });

      await user.save();
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account has been deactivated.'
      });
    }

    console.log('✅ Clerk auth successful, setting req.user:', user._id);
    req.user = user;
    req.clerkUser = clerkUser;
    next();
  } catch (error) {
    console.error('❌ Clerk auth error:', error);
    console.error('❌ Error details:', {
      message: error.message,
      name: error.name,
      stack: error.stack
    });
    res.status(500).json({
      success: false,
      message: 'Server error during authentication.'
    });
  }
};

const combinedAuth = async (req, res, next) => {
  const authHeader = req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No valid token provided.'
    });
  }

  const token = authHeader.substring(7);
  
  // Check for demo tokens FIRST - before any JWT format validation
  if (token.startsWith('demo_user_token_') || token.startsWith('demo_admin_token_')) {
    req.user = {
      _id: 'demo_admin_id',
      email: 'admin@cinema.com',
      fullName: 'Cinema Administrator',
      role: 'admin',
      isActive: true
    };
    return next();
  }
  
  // Check if token is not a valid JWT format (3 parts separated by dots)
  const tokenParts = token.split('.');
  if (tokenParts.length !== 3) {
    return res.status(401).json({
      success: false,
      message: 'Invalid JWT token format. Please login again.',
      error: 'JWT must consist of three parts separated by dots'
    });
  }
  
  // Try Clerk auth first if enabled
  if (isClerkEnabled && clerkClient) {
    try {
      // Try to verify as JWT token first
      const payload = await clerkClient.verifyToken(token, {
        clockSkewInMs: 300000 // Allow 5 minutes clock skew
      });
      
      // Process Clerk auth
      const clerkUserId = payload.sub;
      const clerkUser = await clerkClient.users.getUser(clerkUserId);
      
      let user = await User.findByClerkId(clerkUserId);

      if (!user) {
        const email = clerkUser.emailAddresses.find(e => e.id === clerkUser.primaryEmailAddressId)?.emailAddress;
        
        if (!email) {
          return res.status(400).json({
            success: false,
            message: 'Email not found in Clerk user.'
          });
        }

        user = new User({
          clerkId: clerkUserId,
          fullName: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
          email: email.toLowerCase(),
          phone: clerkUser.primaryPhoneNumber?.phoneNumber || '',
          isEmailVerified: true,
          isActive: true,
          role: 'user',
          username: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        });

        await user.save();
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account has been deactivated.'
        });
      }

      req.user = user;
      req.clerkUser = clerkUser;
      return next();
    } catch (clerkError) {
      // Clerk auth failed, try traditional JWT auth
    }
  }
  
  // Fallback to traditional JWT auth
  const { auth } = require('./auth');
  return auth(req, res, next);
};

module.exports = { clerkAuth, combinedAuth, isClerkEnabled };

