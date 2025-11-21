const { Webhook } = require('svix');
const User = require('../models/User');

const handleClerkWebhook = async (req, res) => {
  try {
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!WEBHOOK_SECRET) {
      throw new Error('CLERK_WEBHOOK_SECRET is not set');
    }

    const headers = req.headers;
    const payload = req.body;

    const svixId = headers['svix-id'];
    const svixTimestamp = headers['svix-timestamp'];
    const svixSignature = headers['svix-signature'];

    if (!svixId || !svixTimestamp || !svixSignature) {
      return res.status(400).json({
        success: false,
        message: 'Missing svix headers'
      });
    }

    const wh = new Webhook(WEBHOOK_SECRET);
    let evt;

    try {
      evt = wh.verify(JSON.stringify(payload), {
        'svix-id': svixId,
        'svix-timestamp': svixTimestamp,
        'svix-signature': svixSignature,
      });
    } catch (err) {
      console.error('Webhook verification failed:', err);
      return res.status(400).json({
        success: false,
        message: 'Webhook verification failed'
      });
    }

    const { id } = evt.data;
    const eventType = evt.type;

    console.log(`Webhook received: ${eventType}`);

    switch (eventType) {
      case 'user.created':
        await handleUserCreated(evt.data);
        break;
      
      case 'user.updated':
        await handleUserUpdated(evt.data);
        break;
      
      case 'user.deleted':
        await handleUserDeleted(evt.data);
        break;
      
      default:
        console.log(`Unhandled event type: ${eventType}`);
    }

    res.status(200).json({
      success: true,
      message: 'Webhook processed successfully'
    });

  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing error'
    });
  }
};

const handleUserCreated = async (data) => {
  try {
    const email = data.email_addresses.find(e => e.id === data.primary_email_address_id)?.email_address;
    
    if (!email) {
      console.error('No email found for user:', data.id);
      return;
    }

    const existingUser = await User.findByClerkId(data.id);
    if (existingUser) {
      console.log('User already exists:', data.id);
      return;
    }

    const user = new User({
      clerkId: data.id,
      fullName: `${data.first_name || ''} ${data.last_name || ''}`.trim() || 'User',
      email: email.toLowerCase(),
      phone: data.primary_phone_number?.phone_number || '',
      isEmailVerified: true,
      isActive: true,
      role: 'user'
    });

    await user.save();
    console.log('User created in database:', user._id);
  } catch (error) {
    console.error('Error creating user:', error);
  }
};

const handleUserUpdated = async (data) => {
  try {
    const user = await User.findByClerkId(data.id);
    
    if (!user) {
      console.log('User not found, creating new user');
      await handleUserCreated(data);
      return;
    }

    const email = data.email_addresses.find(e => e.id === data.primary_email_address_id)?.email_address;

    user.fullName = `${data.first_name || ''} ${data.last_name || ''}`.trim() || user.fullName;
    user.email = email ? email.toLowerCase() : user.email;
    user.phone = data.primary_phone_number?.phone_number || user.phone;

    await user.save();
    console.log('User updated in database:', user._id);
  } catch (error) {
    console.error('Error updating user:', error);
  }
};

const handleUserDeleted = async (data) => {
  try {
    const user = await User.findByClerkId(data.id);
    
    if (!user) {
      console.log('User not found for deletion:', data.id);
      return;
    }

    user.isActive = false;
    user.clerkId = null;
    await user.save();
    
    console.log('User deactivated in database:', user._id);
  } catch (error) {
    console.error('Error deleting user:', error);
  }
};

module.exports = { handleClerkWebhook };

