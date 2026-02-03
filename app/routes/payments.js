const express = require('express');
const router = express.Router();
const paymentsController = require('../controllers/paymentsController');
const { requireAuth } = require('../utils/auth');

// GET /payments
router.get('/', requireAuth, paymentsController.getPaymentForm);

// GET /payments/history
router.get('/history', requireAuth, paymentsController.getPaymentHistory);

// POST /payments
router.post('/', requireAuth, paymentsController.processPayment);

module.exports = router;
