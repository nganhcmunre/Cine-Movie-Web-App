const express = require('express');
const { adminAuth } = require('../middleware/adminAuth');
const {
  getAllMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  getMoviesByStatus,
  searchMovies,
  getMovieStats
} = require('../controllers/movieController');

const router = express.Router();

// Public routes
router.get('/', getAllMovies);
router.get('/search', searchMovies);
router.get('/stats', getMovieStats);
router.get('/status/:status', getMoviesByStatus);
router.get('/:id', getMovieById);

// Test route
router.post('/test', (req, res) => {
  console.log('🧪 Test route hit with body:', req.body);
  res.json({ success: true, message: 'Test successful', receivedData: req.body });
});

// Admin only routes
router.post('/', adminAuth, createMovie);
router.put('/:id', adminAuth, updateMovie);  
router.delete('/:id', adminAuth, deleteMovie);

module.exports = router;