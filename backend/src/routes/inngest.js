const express = require('express');
const { serve } = require('inngest/express');
const { inngest } = require('../config/inngest');
const {
  sendNewMovieEmails,
  sendBookingConfirmationEmail,
  sendShowtimeReminderEmail,
  sendBulkMarketingEmail,
  autoReleaseReservation
} = require('../inngest/functions');

const router = express.Router();

// Debug middleware
router.use('/inngest', (req, res, next) => {
  console.log('🔗 Inngest endpoint hit:', req.method, req.path);
  next();
});

router.use(
  '/inngest',
  serve({
    client: inngest,
    functions: [
      sendNewMovieEmails,
      sendBookingConfirmationEmail,
      sendShowtimeReminderEmail,
      sendBulkMarketingEmail,
      autoReleaseReservation
    ]
  })
);

module.exports = router;

