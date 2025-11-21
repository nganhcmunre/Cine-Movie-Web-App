const Reservation = require('../models/Reservation');
const Booking = require('../models/Booking');
const { inngest } = require('../config/inngest');

const createReservation = async (req, res) => {
  try {
    const { movieId, showtimeId, theaterId, seats, totalPrice } = req.body;
    const userId = req.user._id;

    if (!movieId || !showtimeId || !theaterId || !seats || !totalPrice) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    const existingReservation = await Reservation.findOne({
      user: userId,
      status: 'active',
      expiresAt: { $gt: new Date() }
    });

    if (existingReservation) {
      return res.status(400).json({
        success: false,
        message: 'Bạn đã có một đặt chỗ đang hoạt động',
        reservation: existingReservation
      });
    }

    const conflictingReservations = await Reservation.find({
      showtime: showtimeId,
      seats: { $in: seats },
      status: 'active',
      expiresAt: { $gt: new Date() }
    });

    if (conflictingReservations.length > 0) {
      const reservedSeats = conflictingReservations.flatMap(r => r.seats);
      return res.status(400).json({
        success: false,
        message: 'Một số ghế đã được đặt trước',
        reservedSeats: reservedSeats
      });
    }

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const reservation = new Reservation({
      user: userId,
      movie: movieId,
      showtime: showtimeId,
      theater: theaterId,
      seats,
      totalPrice,
      expiresAt,
      status: 'active'
    });

    await reservation.save();

    await inngest.send({
      name: 'reservation/created',
      data: {
        reservationId: reservation._id.toString(),
        expiresAt: expiresAt.toISOString()
      },
      ts: expiresAt.getTime()
    });

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('movie', 'title poster_path')
      .populate('theater', 'name location');

    res.status(201).json({
      success: true,
      message: 'Đã giữ chỗ trong 10 phút',
      data: populatedReservation
    });
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getUserReservation = async (req, res) => {
  try {
    const userId = req.user._id;

    const reservation = await Reservation.findOne({
      user: userId,
      status: 'active',
      expiresAt: { $gt: new Date() }
    })
    .populate('movie', 'title poster_path')
    .populate('theater', 'name location')
    .populate('showtime');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Không có đặt chỗ nào đang hoạt động'
      });
    }

    res.json({
      success: true,
      data: reservation
    });
  } catch (error) {
    console.error('Get user reservation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const releaseReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const reservation = await Reservation.findOne({
      _id: id,
      user: userId
    });

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đặt chỗ'
      });
    }

    reservation.status = 'cancelled';
    await reservation.save();

    res.json({
      success: true,
      message: 'Đã hủy đặt chỗ'
    });
  } catch (error) {
    console.error('Release reservation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const confirmReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const { paymentMethod } = req.body;

    const reservation = await Reservation.findOne({
      _id: id,
      user: userId,
      status: 'active'
    });

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đặt chỗ hoặc đã hết hạn'
      });
    }

    if (reservation.isExpired()) {
      reservation.status = 'expired';
      await reservation.save();
      
      return res.status(400).json({
        success: false,
        message: 'Đặt chỗ đã hết hạn'
      });
    }

    const bookingCode = `CM${Date.now()}${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const booking = new Booking({
      user: userId,
      movie: reservation.movie,
      showtime: reservation.showtime,
      theater: reservation.theater,
      seats: reservation.seats,
      totalPrice: reservation.totalPrice,
      bookingCode,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod: paymentMethod || 'card'
    });

    await booking.save();

    reservation.status = 'confirmed';
    await reservation.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate('movie')
      .populate('showtime')
      .populate('theater')
      .populate('user');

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
            date: populatedBooking.showtime?.date,
            time: populatedBooking.showtime?.time,
            theater: {
              name: populatedBooking.theater?.name
            }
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

    res.status(201).json({
      success: true,
      message: 'Đặt vé thành công',
      data: populatedBooking
    });
  } catch (error) {
    console.error('Confirm reservation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const extendReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const reservation = await Reservation.findOne({
      _id: id,
      user: userId,
      status: 'active'
    });

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy đặt chỗ'
      });
    }

    if (reservation.attemptCount >= 3) {
      return res.status(400).json({
        success: false,
        message: 'Đã hết số lần gia hạn (tối đa 3 lần)'
      });
    }

    const newExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    reservation.expiresAt = newExpiresAt;
    reservation.attemptCount += 1;
    reservation.lastAttemptAt = new Date();
    await reservation.save();

    await inngest.send({
      name: 'reservation/extended',
      data: {
        reservationId: reservation._id.toString(),
        expiresAt: newExpiresAt.toISOString()
      },
      ts: newExpiresAt.getTime()
    });

    res.json({
      success: true,
      message: 'Đã gia hạn thêm 10 phút',
      data: reservation
    });
  } catch (error) {
    console.error('Extend reservation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
  createReservation,
  getUserReservation,
  releaseReservation,
  confirmReservation,
  extendReservation
};

