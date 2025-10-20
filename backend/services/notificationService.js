// Notification Service for Multi-Channel Welcome Messages
const nodemailer = require('nodemailer');
const twilio = require('twilio');

// Email Configuration
const emailTransporter = nodemailer.createTransporter({
  service: 'gmail', // or your preferred email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// SMS Configuration (Twilio)
const smsClient = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);

// Send Welcome Email
const sendWelcomeEmail = async (userEmail, userName, userRole) => {
  try {
    const roleMessage = userRole === 'volunteer' 
      ? 'You can now help your community and manage volunteer activities!'
      : 'You can now access community services and connect with volunteers!';

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: '🎉 Welcome to Ward Management System!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">🏛️ Ward Management System</h1>
          </div>
          
          <div style="padding: 30px; background: #f9f9f9; border-radius: 0 0 10px 10px;">
            <h2 style="color: #333;">Welcome ${userName}! 🎉</h2>
            
            <p style="font-size: 16px; line-height: 1.6; color: #555;">
              Thank you for registering with our Ward Management System. 
              We're excited to have you as part of our community!
            </p>
            
            <p style="font-size: 16px; line-height: 1.6; color: #555;">
              <strong>Your Role:</strong> ${userRole.charAt(0).toUpperCase() + userRole.slice(1)}
            </p>
            
            <p style="font-size: 16px; line-height: 1.6; color: #555;">
              ${roleMessage}
            </p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL}/login" 
                 style="background: linear-gradient(135deg, #667eea, #764ba2); 
                        color: white; padding: 15px 30px; text-decoration: none; 
                        border-radius: 25px; font-weight: bold;">
                Login to Your Account
              </a>
            </div>
            
            <p style="font-size: 14px; color: #888; text-align: center;">
              Best regards,<br>
              <strong>Ward Management Team</strong>
            </p>
          </div>
        </div>
      `
    };

    await emailTransporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${userEmail}`);
    return { success: true, channel: 'email' };
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    return { success: false, channel: 'email', error: error.message };
  }
};

// Send Welcome SMS
const sendWelcomeSMS = async (phoneNumber, userName, userRole) => {
  try {
    const roleMessage = userRole === 'volunteer' 
      ? 'Help your community & manage volunteer activities!'
      : 'Access community services & connect with volunteers!';

    const message = `🎉 Welcome ${userName}! Thank you for registering with Ward Management System. ${roleMessage} Login now to get started!`;

    await smsClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE,
      to: phoneNumber
    });

    console.log(`✅ Welcome SMS sent to ${phoneNumber}`);
    return { success: true, channel: 'sms' };
  } catch (error) {
    console.error('❌ SMS sending failed:', error);
    return { success: false, channel: 'sms', error: error.message };
  }
};

// Send WhatsApp Message
const sendWelcomeWhatsApp = async (phoneNumber, userName, userRole) => {
  try {
    const roleMessage = userRole === 'volunteer' 
      ? 'You can now help your community and manage volunteer activities!'
      : 'You can now access community services and connect with volunteers!';

    const message = `🎉 Welcome to Ward Management System, ${userName}! 

Thank you for joining our community platform. ${roleMessage}

Login to your account to get started: ${process.env.FRONTEND_URL}/login

Best regards,
Ward Management Team`;

    await smsClient.messages.create({
      body: message,
      from: 'whatsapp:+14155238886', // Twilio WhatsApp Sandbox
      to: `whatsapp:${phoneNumber}`
    });

    console.log(`✅ Welcome WhatsApp sent to ${phoneNumber}`);
    return { success: true, channel: 'whatsapp' };
  } catch (error) {
    console.error('❌ WhatsApp sending failed:', error);
    return { success: false, channel: 'whatsapp', error: error.message };
  }
};

// Send All Welcome Notifications
const sendWelcomeNotifications = async (userData) => {
  const { email, phone, name, role } = userData;
  const results = [];

  // Send Email (Always)
  if (email) {
    const emailResult = await sendWelcomeEmail(email, name, role);
    results.push(emailResult);
  }

  // Send SMS (If phone provided)
  if (phone) {
    const smsResult = await sendWelcomeSMS(phone, name, role);
    results.push(smsResult);
  }

  // Send WhatsApp (If phone provided and WhatsApp enabled)
  if (phone && process.env.WHATSAPP_ENABLED === 'true') {
    const whatsappResult = await sendWelcomeWhatsApp(phone, name, role);
    results.push(whatsappResult);
  }

  return results;
};

module.exports = {
  sendWelcomeEmail,
  sendWelcomeSMS,
  sendWelcomeWhatsApp,
  sendWelcomeNotifications
};
