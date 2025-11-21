const express = require('express');
const { adminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// Get all users (admin only)
router.get('/', adminAuth, (req, res) => {
  res.json({ success: true, message: 'Users endpoint - Coming soon' });
});

module.exports = router;