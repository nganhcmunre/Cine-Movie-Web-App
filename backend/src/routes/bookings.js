const express = require('express');
const {
  createBooking,
  getAllBookings,
  getBookingById,
  getUserBookings,
  cancelBooking,
  getBookingStats,
  getOccupiedSeats
} = require('../controllers/bookingController');
const { combinedAuth } = require('../middleware/clerkAuth');

const router = express.Router();

// Debug middleware for booking routes
router.use((req, res, next) => {
  console.log('🎫 Booking route hit:', req.method, req.path);
  console.log('🔑 Auth header:', req.header('Authorization') ? 'Present' : 'Missing');
  next();
});

router.post('/', combinedAuth, createBooking);
router.get('/user', combinedAuth, getUserBookings);
router.get('/stats', combinedAuth, getBookingStats);
router.get('/occupied-seats', getOccupiedSeats);
router.get('/:id', combinedAuth, getBookingById);
router.put('/:id/cancel', combinedAuth, cancelBooking);
router.get('/', combinedAuth, getAllBookings);

module.exports = router;