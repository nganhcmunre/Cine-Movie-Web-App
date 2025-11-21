const express = require('express');
const {
  syncClerkUser,
  getClerkProfile,
  updateClerkProfile
} = require('../controllers/clerkAuthController');
const { handleClerkWebhook } = require('../controllers/clerkWebhookController');
const { clerkAuth } = require('../middleware/clerkAuth');

const router = express.Router();

// Logging middleware for debugging
router.use((req, res, next) => {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📥 Clerk API Request:', req.method, req.path);
  console.log('Headers:', {
    authorization: req.headers.authorization ? req.headers.authorization.substring(0, 30) + '...' : 'None',
    'content-type': req.headers['content-type']
  });
  next();
});

router.post('/webhooks/clerk', express.raw({ type: 'application/json' }), handleClerkWebhook);

router.post('/sync', clerkAuth, syncClerkUser);
router.get('/profile', clerkAuth, getClerkProfile);
router.put('/profile', clerkAuth, updateClerkProfile);

module.exports = router;

