const express = require('express');
const { body } = require('express-validator');
const {
  getAllShowtimes,
  getShowtimeById,
  getShowtimesByMovie,
  createShowtime,
  updateShowtime,
  deleteShowtime,
  getShowtimeStats
} = require('../controllers/showtimeController');
const { adminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// Validation rules
const showtimeValidation = [
  body('movie')
    .notEmpty()
    .withMessage('Movie ID is required'),
  body('theater')
    .notEmpty()
    .withMessage('Theater ID is required'),
  body('date')
    .isISO8601()
    .withMessage('Date must be a valid ISO 8601 date'),
  body('time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Time must be in HH:MM format'),
  body('price')
    .isNumeric()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('totalSeats')
    .isInt({ min: 1 })
    .withMessage('Total seats must be a positive integer')
];

// Routes
router.get('/stats', getShowtimeStats);
router.get('/movie/:movieId', getShowtimesByMovie);
router.get('/', getAllShowtimes);
router.get('/:id', getShowtimeById);
router.post('/', adminAuth, showtimeValidation, createShowtime);
router.put('/:id', adminAuth, showtimeValidation, updateShowtime);
router.delete('/:id', adminAuth, deleteShowtime);

module.exports = router;
