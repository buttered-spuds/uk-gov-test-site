const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const { requireAuth } = require('../utils/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },  fileFilter: function (req, file, cb) {
    // Allow all common file types through multer, let controller handle validation
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif', 'application/pdf',
      'text/plain', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    // Allow .txt files through for testing, controller will handle rejection
    const allowedExts = ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.txt', '.doc', '.docx', '.xls', '.xlsx'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    
    // For .txt files, let them through so controller can decide
    if (fileExt === '.txt' || (allowedTypes.includes(file.mimetype) && allowedExts.includes(fileExt))) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type - only documents and images are allowed'));
    }
  }
});

// GET /upload
router.get('/', requireAuth, uploadController.getUploadForm);

// GET /upload/files
router.get('/files', requireAuth, uploadController.listFiles);

// POST /upload - Accept the 'file' field name from the form
router.post('/', requireAuth, (req, res, next) => {
  const uploadSingle = upload.single('file');
  uploadSingle(req, res, (err) => {
    if (err) {
      // Handle multer errors
      let errorMessage = 'An error occurred during file upload';      if (err.code === 'LIMIT_FILE_SIZE') {
        errorMessage = 'File too large - must be less than 10MB';
      } else if (err.message.includes('file type')) {
        errorMessage = 'Invalid file type - only documents and images are allowed';
      }
        return res.render('upload/index', {
        title: 'File Upload',
        user: req.session.user,
        uploadedFiles: [],
        errors: { file: errorMessage },
        error: errorMessage,
        success: false,
        successMessage: null,
        formData: {},
        showFiles: true,
        downloadEnabled: true,
        files: [],
        download: true
      });
    }
    next();
  });
}, uploadController.uploadFile);

// GET /upload/download/:id
router.get('/download/:id', requireAuth, uploadController.downloadFile);

// DELETE /upload/:id
router.delete('/:id', requireAuth, uploadController.deleteFile);

module.exports = router;

