const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema({
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: [true, 'Movie is required']
  },
  theater: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Theater',
    required: [true, 'Theater is required']
  },
  date: {
    type: Date,
    required: [true, 'Date is required']
  },
  time: {
    type: String,
    required: [true, 'Time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  availableSeats: {
    type: Number,
    required: [true, 'Available seats is required'],
    min: [0, 'Available seats cannot be negative']
  },
  totalSeats: {
    type: Number,
    required: [true, 'Total seats is required'],
    min: [1, 'Total seats must be at least 1']
  },
  bookedSeats: [{
    type: String
  }],
  status: {
    type: String,
    enum: ['active', 'inactive', 'full', 'ended'],
    default: 'active'
  }
}, {
  timestamps: true
});

showtimeSchema.index({ movie: 1, date: 1, time: 1 });
showtimeSchema.index({ theater: 1, date: 1 });
showtimeSchema.index({ status: 1 });

showtimeSchema.methods.toJSON = function() {
  const showtimeObject = this.toObject();
  delete showtimeObject.__v;
  return showtimeObject;
};

module.exports = mongoose.model('Showtime', showtimeSchema);

