const express = require('express');
const {
  register,
  login,
  getProfile,
  updateProfile,
  logout,
  checkUserStatus
} = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const { combinedAuth } = require('../middleware/clerkAuth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/profile', combinedAuth, getProfile);
router.put('/profile', combinedAuth, updateProfile);
router.post('/logout', combinedAuth, logout);
router.get('/debug/status', combinedAuth, checkUserStatus);

module.exports = router;