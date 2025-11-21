const { clerkClient } = require('@clerk/clerk-sdk-node');
const User = require('../models/User');

const syncClerkUser = async (req, res) => {
  try {
    const clerkUserId = req.clerkUser?.id;
    
    if (!clerkUserId) {
      return res.status(400).json({
        success: false,
        message: 'Clerk user ID not found'
      });
    }

    let user = await User.findByClerkId(clerkUserId);
    
    if (!user) {
      const clerkUser = req.clerkUser;
      const email = clerkUser.emailAddresses.find(e => e.id === clerkUser.primaryEmailAddressId)?.emailAddress;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email not found'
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
        username: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` // Generate unique username
      });

      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'User synced successfully',
      data: {
        user: user.toJSON()
      }
    });

  } catch (error) {
    console.error('Sync user error:', error);
    res.status(500).json({
      success: false,
      message: 'Error syncing user'
    });
  }
};

const getClerkProfile = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        user: req.user.toJSON(),
        clerkUser: {
          id: req.clerkUser.id,
          firstName: req.clerkUser.firstName,
          lastName: req.clerkUser.lastName,
          emailAddresses: req.clerkUser.emailAddresses,
          phoneNumbers: req.clerkUser.phoneNumbers,
          imageUrl: req.clerkUser.imageUrl
        }
      }
    });
  } catch (error) {
    console.error('Get Clerk profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting profile'
    });
  }
};

const updateClerkProfile = async (req, res) => {
  try {
    const { fullName, phone } = req.body;
    const userId = req.user._id;

    if (phone && phone !== req.user.phone) {
      const existingPhone = await User.findOne({ 
        phone, 
        _id: { $ne: userId } 
      });
      
      if (existingPhone) {
        return res.status(400).json({
          success: false,
          message: 'Số điện thoại đã được sử dụng'
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { fullName, phone },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Cập nhật thông tin thành công',
      data: {
        user: updatedUser.toJSON()
      }
    });

  } catch (error) {
    console.error('Update Clerk profile error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: errors[0]
      });
    }

    res.status(500).json({
      success: false,
      message: 'Lỗi server, vui lòng thử lại sau'
    });
  }
};

module.exports = {
  syncClerkUser,
  getClerkProfile,
  updateClerkProfile
};

