const mongoose = require('mongoose');
const User = require('./src/models/User');

async function updateUserRole() {
  try {
    await mongoose.connect('mongodb://localhost:27017/cinema');
    console.log('Connected to MongoDB');
    
    // Update user role to admin
    const result = await User.updateOne(
      { clerkId: 'user_33shnlUR8CfXwRBH6oWH1t1ERVZ' },
      { role: 'admin' }
    );
    
    console.log('Update result:', result);
    
    // Verify the update
    const user = await User.findOne({ clerkId: 'user_33shnlUR8CfXwRBH6oWH1t1ERVZ' });
    console.log('Updated user:', {
      _id: user._id,
      clerkId: user.clerkId,
      fullName: user.fullName,
      email: user.email,
      role: user.role
    });
    
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

updateUserRole();




