const { inngest } = require('../config/inngest');

const Booking = require('../models/Booking');
const Movie = require('../models/Movie');
const User = require('../models/User');

const createBooking = async (req, res) => {
  try {
    const { movieId, showtimeId, theaterId, seats, totalPrice } = req.body;
    const userId = req.user._id;
    
    console.log('🎫 req.user type:', typeof req.user);
    console.log('🎫 req.user:', req.user);
    console.log('🎫 req.user._id:', req.user._id);
    console.log('🎫 req.user.email:', req.user.email);
    
    if (!movieId || !showtimeId || !theaterId || !seats || !totalPrice) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const bookingCode = `CM${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const booking = new Booking({
      user: userId,
      movie: movieId,
      showtime: showtimeId,
      theater: theaterId,
      seats,
      totalPrice,
      bookingCode,
      status: 'confirmed',
      paymentStatus: 'paid'
    });

    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('movie')
      .populate('user');

    if (process.env.INNGEST_EVENT_KEY) {
      try {
        await inngest.send({
          name: 'booking/confirmed',
          data: {
            booking: {
              _id: populatedBooking._id,
              bookingCode: populatedBooking.bookingCode,
              movie: {
                title: populatedBooking.movie?.title,
                _id: populatedBooking.movie?._id
              },
              showtime: {
                id: populatedBooking.showtime,
                date: new Date().toISOString().split('T')[0],
                time: '19:00'
              },
              theater: {
                id: populatedBooking.theater,
                name: 'CineMax Theater'
              },
              seats: populatedBooking.seats,
              totalPrice: populatedBooking.totalPrice
            },
            user: {
              fullName: populatedBooking.user?.fullName,
              email: populatedBooking.user?.email
            }
          }
        });
        console.log('📧 Booking confirmation email queued for:', populatedBooking.user?.email);
      } catch (inngestError) {
        console.warn('⚠️ Failed to queue booking email:', inngestError.message);
      }
    } else {
      console.warn('⚠️ INNGEST_EVENT_KEY not configured - Booking emails disabled');
    }

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: populatedBooking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    const skip = (page - 1) * limit;
    
    const bookings = await Booking.find(query)
      .populate('user', 'fullName email')
      .populate('movie', 'title poster_path')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Booking.countDocuments(query);
    
    res.json({
      success: true,
      data: bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookings: total,
        hasNext: skip + bookings.length < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user')
      .populate('movie');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Get booking by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const bookings = await Booking.find({ user: userId })
      .populate('movie')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }
    
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }
    
    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }
    
    booking.status = 'cancelled';
    await booking.save();
    
    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getBookingStats = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const confirmedBookings = await Booking.countDocuments({ status: 'confirmed' });
    const cancelledBookings = await Booking.countDocuments({ status: 'cancelled' });
    const completedBookings = await Booking.countDocuments({ status: 'completed' });
    
    const totalRevenue = await Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    
    res.json({
      success: true,
      data: {
        totalBookings,
        confirmedBookings,
        cancelledBookings,
        completedBookings,
        totalRevenue: totalRevenue[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Get booking stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getOccupiedSeats = async (req, res) => {
  try {
    const { showtimeId, theaterId } = req.query;
    
    if (!showtimeId || !theaterId) {
      return res.status(400).json({
        success: false,
        message: 'showtimeId and theaterId are required'
      });
    }

    // Get all confirmed bookings for this showtime and theater
    const bookings = await Booking.find({
      showtime: showtimeId,
      theater: theaterId,
      status: { $in: ['confirmed', 'pending'] }
    });

    // Extract all occupied seats
    const occupiedSeats = {};
    bookings.forEach(booking => {
      booking.seats.forEach(seat => {
        occupiedSeats[seat] = {
          status: 'occupied',
          bookingId: booking._id,
          bookingCode: booking.bookingCode
        };
      });
    });

    res.json({
      success: true,
      data: {
        showtimeId,
        theaterId,
        occupiedSeats,
        totalOccupied: Object.keys(occupiedSeats).length
      }
    });
  } catch (error) {
    console.error('Get occupied seats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  getUserBookings,
  cancelBooking,
  getBookingStats,
  getOccupiedSeats
};

