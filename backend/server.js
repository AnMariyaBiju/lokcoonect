// Ward Management System - Backend Server with Email Notifications
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

// Test route to verify server is running
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Ward Management System API is running!',
    timestamp: new Date().toISOString(),
    emailConfigured: !!(process.env.EMAIL_USER && process.env.EMAIL_PASS)
  });
});

// Test email route (for testing purposes)
app.post('/api/test-email', async (req, res) => {
  const { sendWelcomeEmail } = require('./utils/emailService');
  const { email, name, role } = req.body;

  if (!email || !name) {
    return res.status(400).json({ message: 'Email and name are required' });
  }

  try {
    const result = await sendWelcomeEmail(email, name, role || 'user');
    res.json({
      message: 'Test email sent!',
      success: result.success,
      details: result
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to send test email',
      error: error.message
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📧 Email configured: ${!!(process.env.EMAIL_USER && process.env.EMAIL_PASS)}`);
  console.log(`🌐 Test API: http://localhost:${PORT}/api/test`);
  
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    console.log('✅ Email service ready!');
  } else {
    console.log('⚠️  Email not configured. Update .env file with EMAIL_USER and EMAIL_PASS');
  }
});

module.exports = app;
