const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  movie: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: [true, 'Movie is required']
  },
  showtime: {
    type: String,
    required: false
  },
  theater: {
    type: String,
    required: [true, 'Theater is required']
  },
  seats: [{
    type: String,
    required: [true, 'At least one seat is required']
  }],
  totalPrice: {
    type: Number,
    required: [true, 'Total price is required'],
    min: [0, 'Total price cannot be negative']
  },
  bookingCode: {
    type: String,
    required: [true, 'Booking code is required'],
    unique: true,
    uppercase: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'momo', 'vnpay', 'zalopay'],
    default: 'cash'
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ bookingCode: 1 });
bookingSchema.index({ status: 1 });

bookingSchema.methods.toJSON = function() {
  const bookingObject = this.toObject();
  delete bookingObject.__v;
  return bookingObject;
};

module.exports = mongoose.model('Booking', bookingSchema);

