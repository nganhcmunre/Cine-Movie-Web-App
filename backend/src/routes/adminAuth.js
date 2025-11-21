const express = require('express');
const router = express.Router();
const { adminLogin, getAdminProfile, adminLogout } = require('../controllers/adminAuthController');
const { adminAuth } = require('../middleware/adminAuth');

// Admin authentication routes
router.post('/admin-login', adminLogin);
router.get('/admin-profile', adminAuth, getAdminProfile);
router.post('/admin-logout', adminLogout);

module.exports = router;