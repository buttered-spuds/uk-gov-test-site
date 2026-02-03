// Tests for payments controller
const request = require('supertest');
const express = require('express');
const session = require('express-session');
const paymentsController = require('../app/controllers/paymentsController');
const paymentsRoutes = require('../app/routes/payments');

// Setup test app
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'test-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// Mock authenticated user middleware
app.use((req, res, next) => {
  req.session.user = {
    id: 'test-user-123',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User'
  };
  next();
});

// Mock view rendering
app.set('view engine', 'ejs');
app.set('views', './app/views');

// Mock res.render to avoid template errors in tests
const originalRender = require('express/lib/response').render;
require('express/lib/response').render = function(view, locals, callback) {
  if (callback) {
    callback(null, `mocked-${view}-payment-${JSON.stringify(locals || {})}`);
  } else {
    this.send(`mocked-${view}-payment-${JSON.stringify(locals || {})}`);
  }
};

// Use payments routes
app.use('/payments', paymentsRoutes);

describe('Payments Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Payment Form', () => {
    test('should display payment form', async () => {
      const response = await request(app)
        .get('/payments')
        .expect(200);
        
      expect(response.text).toContain('payment');
    });

    test('should process successful payment with valid card', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111111', // Test card ending in 1111 (success)
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });      expect(response.status).toBe(302);
      expect(response.headers.location).toMatch(/^\/payments\?success=true&ref=PAY\d+$/);
    });

    test('should simulate payment failure with declined card', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111112', // Test card ending in 1112 (decline)
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('declined');
    });

    test('should simulate insufficient funds scenario', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111113', // Test card ending in 1113 (insufficient funds)
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('insufficient funds');
    });

    test('should validate required payment fields', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '',
          cardNumber: '',
          expiryMonth: '',
          expiryYear: '',
          cvv: '',
          cardName: '',
          reference: ''
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Enter an amount');
      expect(response.text).toContain('Enter a card number');
      expect(response.text).toContain('Enter the name on card');
    });

    test('should validate card number format', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '1234567890123456', // Invalid card number
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Enter a valid card number');
    });

    test('should validate CVV format', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111111',
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '12', // Invalid CVV (too short)
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Enter a valid CVV');
    });

    test('should validate payment amount', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '0', // Invalid amount
          cardNumber: '4111111111111111',
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Enter a valid amount');
    });

    test('should validate expiry date is not in the past', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111111',
          expiryMonth: '01',
          expiryYear: '2020', // Past year
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Card has expired');
    });
  });

  describe('Payment History', () => {
    test('should display payment history', async () => {
      const response = await request(app)
        .get('/payments/history')
        .expect(200);
        
      expect(response.text).toContain('history');
    });
  });

  describe('Payment Scenarios', () => {
    test('should handle processing error scenario', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111114', // Test card ending in 1114 (processing error)
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('processing error');
    });

    test('should handle expired card scenario', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111115', // Test card ending in 1115 (expired card)
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('expired');
    });

    test('should handle suspected fraud scenario', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111116', // Test card ending in 1116 (fraud)
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('fraud');
    });

    test('should require 3DS authentication for specific cards', async () => {
      const response = await request(app)
        .post('/payments')
        .send({
          amount: '25.50',
          cardNumber: '4111111111111117', // Test card ending in 1117 (3DS required)
          expiryMonth: '12',
          expiryYear: '2025',
          cvv: '123',
          cardName: 'Test User',
          reference: 'TEST123'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('3D Secure');
    });
  });
});
