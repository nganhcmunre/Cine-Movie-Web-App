const Showtime = require('../models/Showtime');
const Movie = require('../models/Movie');
const Theater = require('../models/Theater');

const getAllShowtimes = async (req, res) => {
  try {
    const { page = 1, limit = 20, movieId, theaterId, date, status } = req.query;
    
    let query = {};
    
    if (movieId) query.movie = movieId;
    if (theaterId) query.theater = theaterId;
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }
    if (status) query.status = status;
    
    const skip = (page - 1) * limit;
    
    const showtimes = await Showtime.find(query)
      .populate('movie', 'title poster_path')
      .populate('theater', 'name location')
      .sort({ date: 1, time: 1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Showtime.countDocuments(query);
    
    res.json({
      success: true,
      data: showtimes,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalShowtimes: total,
        hasNext: skip + showtimes.length < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all showtimes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getShowtimeById = async (req, res) => {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .populate('movie')
      .populate('theater');
    
    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Showtime not found'
      });
    }
    
    res.json({
      success: true,
      data: showtime
    });
  } catch (error) {
    console.error('Get showtime by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getShowtimesByMovie = async (req, res) => {
  try {
    const { movieId } = req.params;
    const { date } = req.query;
    
    let query = { movie: movieId };
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }
    
    const showtimes = await Showtime.find(query)
      .populate('movie', 'title poster_path')
      .populate('theater', 'name location')
      .sort({ date: 1, time: 1 });
    
    res.json({
      success: true,
      data: showtimes
    });
  } catch (error) {
    console.error('Get showtimes by movie error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const createShowtime = async (req, res) => {
  try {
    console.log('🎬 Creating showtime with data:', req.body);
    const { movie, theater, date, time, price, totalSeats } = req.body;
    
    // Validate movie exists
    const movieDoc = await Movie.findById(movie);
    if (!movieDoc) {
      return res.status(400).json({
        success: false,
        message: 'Movie not found'
      });
    }
    
    // Validate theater exists
    const theaterDoc = await Theater.findById(theater);
    if (!theaterDoc) {
      return res.status(400).json({
        success: false,
        message: 'Theater not found'
      });
    }
    
    // Check for duplicate showtime
    const existingShowtime = await Showtime.findOne({
      movie: movie,
      theater: theater,
      date: new Date(date),
      time: time
    });
    
    if (existingShowtime) {
      return res.status(400).json({
        success: false,
        message: 'Showtime already exists for this movie, theater, date and time'
      });
    }
    
    const showtime = new Showtime({
      movie: movie,
      theater: theater,
      date: new Date(date),
      time: time,
      price: price,
      totalSeats: totalSeats,
      availableSeats: totalSeats,
      bookedSeats: [],
      status: 'active'
    });
    
    await showtime.save();
    
    const populatedShowtime = await Showtime.findById(showtime._id)
      .populate('movie', 'title poster_path')
      .populate('theater', 'name location');
    
    res.status(201).json({
      success: true,
      message: 'Showtime created successfully',
      data: populatedShowtime
    });
  } catch (error) {
    console.error('Create showtime error:', error);
    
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

const updateShowtime = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Convert date string to Date object if provided
    if (updateData.date) {
      updateData.date = new Date(updateData.date);
    }
    
    const showtime = await Showtime.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('movie', 'title poster_path')
     .populate('theater', 'name location');
    
    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Showtime not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Showtime updated successfully',
      data: showtime
    });
  } catch (error) {
    console.error('Update showtime error:', error);
    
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

const deleteShowtime = async (req, res) => {
  try {
    const showtime = await Showtime.findByIdAndDelete(req.params.id);
    
    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Showtime not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Showtime deleted successfully'
    });
  } catch (error) {
    console.error('Delete showtime error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

const getShowtimeStats = async (req, res) => {
  try {
    const totalShowtimes = await Showtime.countDocuments();
    const activeShowtimes = await Showtime.countDocuments({ status: 'active' });
    const inactiveShowtimes = await Showtime.countDocuments({ status: 'inactive' });
    const fullShowtimes = await Showtime.countDocuments({ status: 'full' });
    
    const totalSeats = await Showtime.aggregate([
      { $group: { _id: null, total: { $sum: '$totalSeats' } } }
    ]);
    
    const availableSeats = await Showtime.aggregate([
      { $group: { _id: null, total: { $sum: '$availableSeats' } } }
    ]);
    
    res.json({
      success: true,
      data: {
        totalShowtimes,
        activeShowtimes,
        inactiveShowtimes,
        fullShowtimes,
        totalSeats: totalSeats[0]?.total || 0,
        availableSeats: availableSeats[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Get showtime stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

module.exports = {
  getAllShowtimes,
  getShowtimeById,
  getShowtimesByMovie,
  createShowtime,
  updateShowtime,
  deleteShowtime,
  getShowtimeStats
};
