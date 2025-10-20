// Enhanced Registration Route with Multi-Channel Notifications
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendWelcomeNotifications } = require('../services/notificationService');

const router = express.Router();

// Register Route with Notifications
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, ward, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new user
    const newUser = new User({
      name,
      email,
      phone,
      ward,
      password: hashedPassword,
      role: role || 'user'
    });

    await newUser.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Prepare user data for response
    const userData = {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      ward: newUser.ward,
      role: newUser.role,
      token
    };

    // Send welcome notifications (async - don't wait for completion)
    sendWelcomeNotifications({
      email: newUser.email,
      phone: newUser.phone,
      name: newUser.name,
      role: newUser.role
    }).then(results => {
      console.log('📱 Notification results:', results);
    }).catch(error => {
      console.error('❌ Notification error:', error);
    });

    // Send success response immediately
    res.status(201).json({
      message: 'Registration successful! Welcome notifications sent.',
      ...userData
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

module.exports = router;
