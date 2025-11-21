const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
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
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Showtime',
    required: true
  },
  theater: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Theater',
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
  status: {
    type: String,
    enum: ['active', 'expired', 'confirmed', 'cancelled'],
    default: 'active'
  },
  expiresAt: {
    type: Date,
    required: true,
    index: true
  },
  attemptCount: {
    type: Number,
    default: 0
  },
  lastAttemptAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

reservationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
reservationSchema.index({ user: 1, status: 1 });
reservationSchema.index({ showtime: 1, status: 1 });

reservationSchema.methods.isExpired = function() {
  return new Date() > this.expiresAt;
};

reservationSchema.methods.getRemainingTime = function() {
  const now = new Date();
  const remaining = this.expiresAt - now;
  return Math.max(0, Math.floor(remaining / 1000));
};

reservationSchema.methods.toJSON = function() {
  const reservationObject = this.toObject();
  reservationObject.remainingSeconds = this.getRemainingTime();
  delete reservationObject.__v;
  return reservationObject;
};

module.exports = mongoose.model('Reservation', reservationSchema);

