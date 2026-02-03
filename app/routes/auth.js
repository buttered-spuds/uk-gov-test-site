const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Home page redirects to login
router.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect('/dashboard');
  }
  res.redirect('/login');
});

// Authentication routes
router.get('/login', authController.showLogin);
router.post('/login', authController.processLogin);
router.get('/register', authController.showRegister);
router.post('/register', authController.processRegister);
router.post('/logout', authController.logout);

module.exports = router;
