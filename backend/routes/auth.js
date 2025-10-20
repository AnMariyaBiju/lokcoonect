// Complete Auth Routes with Email Notifications
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendWelcomeEmail } = require('../utils/emailService');

const router = express.Router();

// You'll need to import your User model here
// const User = require('../models/User');

// Register Route with Email Notifications
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, ward, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    // Check if user already exists
    // const existingUser = await User.findOne({ email });
    // if (existingUser) {
    //   return res.status(400).json({ message: 'User already exists with this email' });
    // }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new user (uncomment when you have User model)
    /*
    const newUser = new User({
      name,
      email,
      phone,
      ward,
      password: hashedPassword,
      role: role || 'user'
    });

    await newUser.save();
    */

    // For demo purposes, create a mock user object
    const newUser = {
      _id: 'demo-user-id',
      name,
      email,
      phone,
      ward,
      role: role || 'user'
    };

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: newUser._id, 
        email: newUser.email, 
        role: newUser.role 
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // 🎉 SEND WELCOME EMAIL (This is the magic!)
    sendWelcomeEmail(newUser.email, newUser.name, newUser.role)
      .then(result => {
        if (result.success) {
          console.log(`✅ Welcome email sent to ${newUser.email}`);
        } else {
          console.log(`❌ Failed to send email: ${result.error}`);
        }
      })
      .catch(error => {
        console.log(`❌ Email error: ${error.message}`);
      });

    // Send response immediately (don't wait for email)
    res.status(201).json({
      message: 'Registration successful! Welcome email sent.',
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      ward: newUser.ward,
      role: newUser.role,
      token
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      message: 'Registration failed. Please try again.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Login Route (basic example)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user (uncomment when you have User model)
    // const user = await User.findOne({ email });
    // if (!user) {
    //   return res.status(401).json({ message: 'Invalid credentials' });
    // }

    // Check password (uncomment when you have User model)
    // const isPasswordValid = await bcrypt.compare(password, user.password);
    // if (!isPasswordValid) {
    //   return res.status(401).json({ message: 'Invalid credentials' });
    // }

    // For demo purposes
    const user = {
      _id: 'demo-user-id',
      name: 'Demo User',
      email,
      role: 'user'
    };

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed. Please try again.' });
  }
});

module.exports = router;
