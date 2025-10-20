// Integration Example: How to add email notifications to your existing registration route

const { sendWelcomeEmail } = require('./utils/emailService');

// Example: Update your existing registration route
// Add this to your auth.js or wherever your registration route is

/*
// BEFORE (your existing registration route)
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, ward, password, role } = req.body;

    // ... existing validation and user creation code ...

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

    res.status(201).json({
      message: 'Registration successful!',
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      token
    });

  } catch (error) {
    res.status(500).json({ message: 'Registration failed' });
  }
});
*/

// AFTER (with email notifications) - Just add these lines:
/*
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, ward, password, role } = req.body;

    // ... existing validation and user creation code ...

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

    // 🆕 ADD THIS: Send welcome email (async - don't wait)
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
      role: newUser.role,
      token
    });

  } catch (error) {
    res.status(500).json({ message: 'Registration failed' });
  }
});
*/

// That's it! Just 3 simple additions:
// 1. Import the email service
// 2. Call sendWelcomeEmail after user creation
// 3. Update success message

module.exports = {
  // Example usage
  exampleIntegration: `
    // 1. Add to top of your auth route file:
    const { sendWelcomeEmail } = require('./utils/emailService');
    
    // 2. Add after user.save() in your registration route:
    sendWelcomeEmail(newUser.email, newUser.name, newUser.role);
    
    // 3. That's it! Users will get beautiful welcome emails.
  `
};
