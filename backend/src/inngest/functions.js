const { inngest } = require('../config/inngest');
const { sendEmail, sendBulkEmail } = require('../services/emailService');
const { 
  getNewMovieEmailTemplate, 
  getBookingConfirmationEmailTemplate,
  getShowtimeReminderEmailTemplate 
} = require('../templates/emailTemplates');
const User = require('../models/User');

const sendNewMovieEmails = inngest.createFunction(
  { 
    id: 'send-new-movie-emails',
    name: 'Send New Movie Notification Emails'
  },
  { event: 'movie/created' },
  async ({ event, step }) => {
    console.log('🎬 Inngest function triggered: sendNewMovieEmails');
    console.log('📧 Event data:', JSON.stringify(event.data, null, 2));
    const { movie } = event.data;

    const users = await step.run('fetch-active-users', async () => {
      const foundUsers = await User.find({ isActive: true, isEmailVerified: true });
      console.log('👥 Found users:', foundUsers.length);
      console.log('📧 User emails:', foundUsers.map(u => u.email));
      return foundUsers;
    });

    if (!users || users.length === 0) {
      console.log('❌ No active users found to send emails');
      return { success: true, message: 'No users to notify' };
    }

    const emailBatches = [];
    const batchSize = 50;
    
    for (let i = 0; i < users.length; i += batchSize) {
      const batch = users.slice(i, i + batchSize);
      emailBatches.push(batch);
    }

    const results = await step.run('send-emails-in-batches', async () => {
      const batchResults = [];
      
      for (const [index, batch] of emailBatches.entries()) {
        console.log(`📤 Processing batch ${index + 1}/${emailBatches.length}`);
        console.log(`📧 Sending to ${batch.length} users:`, batch.map(u => u.email));
        
        const emails = batch.map(user => ({
          to: user.email,
          subject: `🎬 Phim Mới: ${movie.title} - Đặt Vé Ngay!`,
          html: getNewMovieEmailTemplate(user.fullName, movie)
        }));

        console.log('📨 Email data sample:', {
          to: emails[0]?.to,
          subject: emails[0]?.subject,
          htmlLength: emails[0]?.html?.length
        });

        const result = await sendBulkEmail(emails);
        console.log('📊 Batch result:', result);
        batchResults.push(result);
        
        if (index < emailBatches.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      
      return batchResults;
    });

    const totalSent = results.reduce((sum, r) => sum + (r.successful || 0), 0);
    const totalFailed = results.reduce((sum, r) => sum + (r.failed || 0), 0);

    console.log(`New movie email campaign completed: ${totalSent} sent, ${totalFailed} failed`);

    return {
      success: true,
      movie: movie.title,
      totalUsers: users.length,
      totalSent,
      totalFailed,
      batches: emailBatches.length
    };
  }
);

const sendBookingConfirmationEmail = inngest.createFunction(
  {
    id: 'send-booking-confirmation-email',
    name: 'Send Booking Confirmation Email'
  },
  { event: 'booking/confirmed' },
  async ({ event, step }) => {
    const { booking, user } = event.data;

    const result = await step.run('send-confirmation-email', async () => {
      return await sendEmail({
        to: user.email,
        subject: `✅ Xác Nhận Đặt Vé - ${booking.movie?.title || 'CineMax'}`,
        html: getBookingConfirmationEmailTemplate(user.fullName, booking)
      });
    });

    if (booking.showtime?.date && booking.showtime?.time) {
      await step.run('schedule-reminder-email', async () => {
        const showtimeDate = new Date(booking.showtime.date);
        const [hours, minutes] = booking.showtime.time.split(':');
        showtimeDate.setHours(parseInt(hours), parseInt(minutes));
        
        const reminderTime = new Date(showtimeDate.getTime() - (2 * 60 * 60 * 1000));
        
        if (reminderTime > new Date()) {
          await inngest.send({
            name: 'booking/reminder-scheduled',
            data: {
              booking,
              user,
              scheduledFor: reminderTime.toISOString()
            },
            ts: reminderTime.getTime()
          });
          
          console.log(`Reminder scheduled for ${reminderTime.toISOString()}`);
        }
      });
    }

    return {
      success: result.success,
      bookingId: booking._id,
      userEmail: user.email,
      emailResult: result
    };
  }
);

const sendShowtimeReminderEmail = inngest.createFunction(
  {
    id: 'send-showtime-reminder-email',
    name: 'Send Showtime Reminder Email'
  },
  { event: 'booking/reminder-scheduled' },
  async ({ event, step }) => {
    const { booking, user } = event.data;

    const result = await step.run('send-reminder-email', async () => {
      return await sendEmail({
        to: user.email,
        subject: `⏰ Nhắc Nhở: ${booking.movie?.title || 'Suất chiếu'} sắp bắt đầu!`,
        html: getShowtimeReminderEmailTemplate(user.fullName, booking)
      });
    });

    return {
      success: result.success,
      bookingId: booking._id,
      userEmail: user.email,
      emailResult: result
    };
  }
);

const sendBulkMarketingEmail = inngest.createFunction(
  {
    id: 'send-bulk-marketing-email',
    name: 'Send Bulk Marketing Email'
  },
  { event: 'marketing/bulk-email' },
  async ({ event, step }) => {
    const { subject, htmlContent, userFilter } = event.data;

    const users = await step.run('fetch-users', async () => {
      const filter = { isActive: true, isEmailVerified: true, ...userFilter };
      return await User.find(filter);
    });

    if (!users || users.length === 0) {
      return { success: true, message: 'No users match the filter' };
    }

    const emails = users.map(user => ({
      to: user.email,
      subject,
      html: htmlContent.replace('{{userName}}', user.fullName)
    }));

    const result = await step.run('send-bulk-emails', async () => {
      return await sendBulkEmail(emails);
    });

    return {
      success: true,
      totalUsers: users.length,
      ...result
    };
  }
);

const autoReleaseReservation = inngest.createFunction(
  {
    id: 'auto-release-reservation',
    name: 'Auto-release Expired Reservation'
  },
  { event: 'reservation/created' },
  async ({ event, step }) => {
    const { reservationId } = event.data;

    await step.sleep('wait-10-minutes', '10m');

    const Reservation = require('../models/Reservation');
    
    const result = await step.run('check-and-release', async () => {
      const reservation = await Reservation.findById(reservationId);
      
      if (!reservation) {
        return { 
          success: false, 
          message: 'Reservation not found',
          reservationId 
        };
      }

      if (reservation.status !== 'active') {
        return { 
          success: true, 
          message: 'Reservation already processed',
          status: reservation.status,
          reservationId
        };
      }

      reservation.status = 'expired';
      await reservation.save();

      console.log(`✅ Auto-released reservation: ${reservationId}`);

      return {
        success: true,
        message: 'Reservation auto-released',
        reservationId,
        seats: reservation.seats
      };
    });

    return result;
  }
);

module.exports = {
  sendNewMovieEmails,
  sendBookingConfirmationEmail,
  sendShowtimeReminderEmail,
  sendBulkMarketingEmail,
  autoReleaseReservation
};

