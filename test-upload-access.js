// Test script to verify upload page works with authentication
const request = require('supertest');
const express = require('express');
const session = require('express-session');

// Import the actual app components
const authRoutes = require('./app/routes/auth');
const uploadRoutes = require('./app/routes/upload');
const multer = require('multer');
const path = require('path');

// Create test app that mimics the real server
const app = express();

// Set up middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session configuration
app.use(session({
  secret: 'test-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'app/views'));

// Mock res.render to avoid template errors
const originalRender = require('express/lib/response').render;
require('express/lib/response').render = function(view, locals, callback) {
  if (callback) {
    callback(null, `rendered-${view}-with-${JSON.stringify(locals || {})}`);
  } else {
    this.send(`rendered-${view}-with-${JSON.stringify(locals || {})}`);
  }
};

// Routes
app.use('/', authRoutes);
app.use('/upload', uploadRoutes);

async function testUploadAccess() {
  console.log('Testing upload page access...');
  
  try {
    // First, try to access upload page without authentication
    console.log('\n1. Testing upload page without authentication:');
    const response1 = await request(app)
      .get('/upload')
      .expect(302); // Should redirect to login
    
    console.log('✓ Redirects to login when not authenticated:', response1.headers.location);
    
    // Create authenticated session by logging in
    console.log('\n2. Testing login and upload page access:');
    const agent = request.agent(app);
    
    // Login with admin credentials
    const loginResponse = await agent
      .post('/login')
      .send({
        email: 'admin@example.com',
        password: 'Admin123!'
      })
      .expect(302); // Should redirect to dashboard
      
    console.log('✓ Login successful, redirects to:', loginResponse.headers.location);
    
    // Now try to access upload page with authenticated session
    const uploadResponse = await agent
      .get('/upload')
      .expect(200); // Should work now
      
    console.log('✓ Upload page accessible when authenticated');
    console.log('✓ Upload page content contains required elements:', 
      uploadResponse.text.includes('upload') ? 'YES' : 'NO');
    
    console.log('\n✅ All upload access tests passed!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testUploadAccess();
