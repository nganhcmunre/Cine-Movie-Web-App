const express = require('express');
const {
  createReservation,
  getUserReservation,
  releaseReservation,
  confirmReservation,
  extendReservation
} = require('../controllers/reservationController');
const { combinedAuth } = require('../middleware/clerkAuth');

const router = express.Router();

router.post('/', combinedAuth, createReservation);
router.get('/active', combinedAuth, getUserReservation);
router.delete('/:id', combinedAuth, releaseReservation);
router.post('/:id/confirm', combinedAuth, confirmReservation);
router.post('/:id/extend', combinedAuth, extendReservation);

module.exports = router;

