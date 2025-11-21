const { Resend } = require('resend');

let resend = null;

if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
  console.log('✅ Resend email service initialized');
} else {
  console.warn('⚠️ RESEND_API_KEY not configured - Email features will be disabled');
}

const sendEmail = async ({ to, subject, html }) => {
  try {
    console.log('📧 sendEmail called:', { to, subject, htmlLength: html?.length });
    
    if (!resend) {
      console.warn('❌ RESEND_API_KEY not configured, skipping email send');
      return { success: false, message: 'Email service not configured' };
    }

    console.log('📤 Sending email via Resend...');
    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'CineMax <onboarding@resend.dev>',
      to: Array.isArray(to) ? to : [to],
      subject,
      html
    });

    console.log('✅ Email sent successfully:', data);
    return { success: true, data };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    console.error('❌ Error details:', {
      message: error.message,
      status: error.status,
      name: error.name
    });
    return { success: false, error: error.message };
  }
};

const sendBulkEmail = async (emails) => {
  try {
    if (!resend) {
      console.warn('RESEND_API_KEY not configured, skipping bulk email send');
      return { success: false, message: 'Email service not configured' };
    }

    const results = await Promise.allSettled(
      emails.map(email => sendEmail(email))
    );

    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
    const failed = results.length - successful;

    console.log(`Bulk email sent: ${successful} successful, ${failed} failed`);
    
    return { 
      success: true, 
      total: results.length,
      successful,
      failed,
      results 
    };
  } catch (error) {
    console.error('Error sending bulk email:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmail,
  sendBulkEmail
};

