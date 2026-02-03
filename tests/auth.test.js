// Tests for authentication controller
const request = require('supertest');
const express = require('express');
const session = require('express-session');
const authController = require('../app/controllers/authController');
const authRoutes = require('../app/routes/auth');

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

// Mock view rendering
app.set('view engine', 'ejs');
app.set('views', './app/views');

// Mock res.render to avoid template errors in tests
const originalRender = require('express/lib/response').render;
require('express/lib/response').render = function(view, locals, callback) {
  if (callback) {
    callback(null, `mocked-${view}-${JSON.stringify(locals || {})}`);
  } else {
    this.send(`mocked-${view}-${JSON.stringify(locals || {})}`);
  }
};

// Add error handling middleware for debugging
app.use((err, req, res, next) => {
  console.error('Test Error:', err);
  res.status(500).send('Internal Server Error: ' + err.message);
});

// Use auth routes
app.use('/', authRoutes);

describe('Authentication Controller', () => {  beforeEach(() => {
    // Reset any test data
    jest.clearAllMocks();
    
    // Setup test user
    const { users, loginAttempts } = require('../app/utils/dataStore');
    const { auth } = require('../app/utils/auth');
    
    // Clear users and login attempts
    users.clear();
    loginAttempts.clear();
    
    const testUser = {
      id: 'test-user-123',
      firstName: 'Test',
      lastName: 'User',
      email: 'user@example.com',
      password: auth.hashPassword('Password123!'),
      phone: '07700900123',
      address: {
        line1: '',
        line2: '',
        city: '',
        postcode: ''
      },
      createdAt: new Date()
    };
    users.set('test-user-123', testUser);
  });

  describe('Login', () => {
    test('should display login form', async () => {
      const response = await request(app)
        .get('/login')
        .expect(200);
        
      // Check that it attempts to render the login view
      expect(response.text).toContain('login');
    });

    test('should reject login with invalid credentials', async () => {
      const response = await request(app)
        .post('/login')
        .send({
          email: 'invalid@example.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(200);
      // Should render login page with error
      expect(response.text).toContain('error');
    });

    test('should accept valid credentials', async () => {
      const response = await request(app)
        .post('/login')
        .send({
          email: 'user@example.com',
          password: 'Password123!'
        });

      // Should redirect to dashboard on successful login
      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/dashboard');
    });

    test('should validate required fields', async () => {
      const response = await request(app)
        .post('/login')
        .send({
          email: '',
          password: ''
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Enter your email address');
      expect(response.text).toContain('Enter your password');
    });

    test('should validate email format', async () => {
      const response = await request(app)
        .post('/login')
        .send({
          email: 'invalid-email',
          password: 'Password123!'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Enter a valid email address');
    });
  });

  describe('Registration', () => {
    test('should display registration form', async () => {
      const response = await request(app)
        .get('/register')
        .expect(200);
        
      expect(response.text).toContain('register');
    });

    test('should register new user with valid data', async () => {
      const response = await request(app)
        .post('/register')
        .send({
          firstName: 'Test',
          lastName: 'User',
          email: 'newuser@example.com',
          phone: '07700900123',
          password: 'Password123!',
          confirmPassword: 'Password123!',
          acceptTerms: 'on'
        });

      // Should redirect to dashboard after successful registration
      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/dashboard');
    });

    test('should reject registration with mismatched passwords', async () => {
      const response = await request(app)
        .post('/register')
        .send({
          firstName: 'Test',
          lastName: 'User',
          email: 'newuser2@example.com',
          phone: '07700900123',
          password: 'Password123!',
          confirmPassword: 'DifferentPassword!',
          acceptTerms: 'on'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('Passwords do not match');
    });

    test('should reject registration without accepting terms', async () => {
      const response = await request(app)
        .post('/register')
        .send({
          firstName: 'Test',
          lastName: 'User',
          email: 'newuser3@example.com',
          phone: '07700900123',
          password: 'Password123!',
          confirmPassword: 'Password123!'
          // acceptTerms not included
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('You must accept the terms and conditions');
    });
  });

  describe('Account Locking', () => {
    test('should lock account after 3 failed login attempts', async () => {
      // First failed attempt
      await request(app)
        .post('/login')
        .send({
          email: 'user@example.com',
          password: 'wrongpassword'
        });

      // Second failed attempt
      await request(app)
        .post('/login')
        .send({
          email: 'user@example.com',
          password: 'wrongpassword'
        });

      // Third failed attempt - should lock account
      const response = await request(app)
        .post('/login')
        .send({
          email: 'user@example.com',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(200);
      expect(response.text).toContain('locked');
    });
  });

  describe('Logout', () => {
    test('should logout user and redirect to login', async () => {
      const agent = request.agent(app);
      
      // Login first
      await agent
        .post('/login')
        .send({
          email: 'user@example.com',
          password: 'Password123!'
        });

      // Then logout
      const response = await agent
        .post('/logout');      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/login?logout=true');
    });
  });
});
