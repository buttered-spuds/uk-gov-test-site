require('dotenv').config();
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and PDF files are allowed.'));
    }
  }
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, // Set to true in production with HTTPS
    maxAge: 30 * 60 * 1000 // 30 minutes
  }
}));

// View engine setup
app.use(expressLayouts);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'app/views'));
app.set('layout', 'layout');

// Make upload middleware available to routes
app.locals.upload = upload;

// Routes
const authRoutes = require('./app/routes/auth');
const dashboardRoutes = require('./app/routes/dashboard');
const profileRoutes = require('./app/routes/profile');
const formsRoutes = require('./app/routes/forms');
const paymentsRoutes = require('./app/routes/payments');
const dataTableRoutes = require('./app/routes/dataTable');
const uploadRoutes = require('./app/routes/upload');
const contactRoutes = require('./app/routes/contact');
const apiRoutes = require('./app/routes/api');

app.use('/', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/profile', profileRoutes);
app.use('/forms', formsRoutes);
app.use('/payments', paymentsRoutes);
app.use('/data-table', dataTableRoutes);
app.use('/upload', uploadRoutes);
app.use('/contact', contactRoutes);
app.use('/api', apiRoutes);

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).render('upload', {
        error: 'File too large. Maximum size is 5MB.',
        user: req.session.user,
        title: 'File Upload'
      });
    }  }
    console.error(error);
  res.status(500).render('error', {
    error: 'Something went wrong. Please try again.',
    message: error.message || 'An unexpected error occurred',
    user: req.session.user,
    title: 'Error',
    statusCode: 500
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).render('error', {
    error: 'Page not found.',
    message: 'The requested page could not be found',
    user: req.session.user,
    title: 'Page Not Found',
    statusCode: 404
  });
});

app.listen(PORT, () => {
  console.log(`UK Government v1 Playground running on http://localhost:${PORT}`);
});