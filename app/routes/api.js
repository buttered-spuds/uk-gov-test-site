const express = require('express');
const router = express.Router();
const { users, fines, applications } = require('../utils/dataStore');

// API Routes for automation testing

// GET /api/user/:id
router.get('/user/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.get(userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Don't send password in API response
  const { password, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});

// GET /api/fines
router.get('/fines', (req, res) => {
  const finesArray = Array.from(fines.values());
  res.json(finesArray);
});

// GET /api/applications
router.get('/applications', (req, res) => {
  const applicationsArray = Array.from(applications.values());
  res.json(applicationsArray);
});

// POST /api/payments
router.post('/payments', (req, res) => {
  const { ticket_number, amount } = req.body;
  
  if (!ticket_number || !amount) {
    return res.status(400).json({ 
      error: 'Missing required fields: ticket_number and amount' 
    });
  }

  // Simulate payment processing
  const paymentReference = `PAY${Date.now()}${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
  
  res.json({
    success: true,
    reference: paymentReference,
    amount: parseFloat(amount),
    ticket_number,
    processed_at: new Date().toISOString()
  });
});

// POST /api/profile
router.post('/profile', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { name, email, phone } = req.body;
  const userId = req.session.user.id;
  const user = users.get(userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Update user data
  const updatedUser = {
    ...user,
    name: name || user.name,
    email: email || user.email,
    phone: phone || user.phone
  };

  users.set(userId, updatedUser);

  // Update session
  req.session.user.name = updatedUser.name;
  req.session.user.email = updatedUser.email;

  const { password, ...userWithoutPassword } = updatedUser;
  res.json(userWithoutPassword);
});

// GET /api/session
router.get('/session', (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ authenticated: false });
  }

  res.json({
    authenticated: true,
    user: req.session.user,
    token: req.session.token
  });
});

// DELETE /api/session
router.delete('/session', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to logout' });
    }
    res.json({ success: true, message: 'Logged out successfully' });
  });
});

module.exports = router;
