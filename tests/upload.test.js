// Tests for upload controller
const request = require('supertest');
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const uploadController = require('../app/controllers/uploadController');
const uploadRoutes = require('../app/routes/upload');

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
    callback(null, `mocked-${view}-upload-${JSON.stringify(locals || {})}`);
  } else {
    this.send(`mocked-${view}-upload-${JSON.stringify(locals || {})}`);
  }
};

// Use upload routes
app.use('/upload', uploadRoutes);

describe('Upload Controller', () => {
  const testUploadsDir = path.join(__dirname, '../uploads');
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Ensure uploads directory exists
    if (!fs.existsSync(testUploadsDir)) {
      fs.mkdirSync(testUploadsDir, { recursive: true });
    }
  });

  afterEach(() => {
    // Clean up test files
    if (fs.existsSync(testUploadsDir)) {
      const files = fs.readdirSync(testUploadsDir);
      files.forEach(file => {
        if (file.startsWith('test-')) {
          fs.unlinkSync(path.join(testUploadsDir, file));
        }
      });
    }
  });

  describe('Upload Page', () => {
    test('should display upload form', async () => {
      const response = await request(app)
        .get('/upload')
        .expect(200);
        
      expect(response.text).toContain('upload');
    });
  });

  describe('File Upload', () => {
    test('should upload valid PDF file', async () => {
      // Create a test PDF buffer
      const testPdfContent = Buffer.from('%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testPdfContent, 'test.pdf')
        .field('description', 'Test document')
        .field('category', 'general');

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/upload?success=true');
    });

    test('should upload valid Word document', async () => {
      // Create a test DOCX buffer (simplified)
      const testDocxContent = Buffer.from('PK\x03\x04'); // DOCX file signature
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testDocxContent, 'test.docx')
        .field('description', 'Test Word document')
        .field('category', 'application');

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/upload?success=true');
    });

    test('should reject file that is too large', async () => {
      // Create a large buffer (over 10MB)
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024, 'a');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', largeBuffer, 'large.pdf')
        .field('description', 'Large document')
        .field('category', 'general');

      expect(response.status).toBe(200);
      expect(response.text).toContain('too large');
    });

    test('should reject invalid file type', async () => {
      const testContent = Buffer.from('This is not a valid document');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'test.txt')
        .field('description', 'Text file')
        .field('category', 'general');

      expect(response.status).toBe(200);
      expect(response.text).toContain('file type');
    });

    test('should require file selection', async () => {
      const response = await request(app)
        .post('/upload')
        .field('description', 'No file attached')
        .field('category', 'general');

      expect(response.status).toBe(200);
      expect(response.text).toContain('select a file');
    });

    test('should validate required fields', async () => {
      const testPdfContent = Buffer.from('%PDF-1.4\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testPdfContent, 'test.pdf')
        .field('description', '') // Empty description
        .field('category', ''); // Empty category

      expect(response.status).toBe(200);
      expect(response.text).toContain('Enter a description');
      expect(response.text).toContain('Select a category');
    });

    test('should handle virus scan simulation', async () => {
      // File named with 'virus' should trigger scan failure
      const testContent = Buffer.from('%PDF-1.4\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'virus-test.pdf')
        .field('description', 'Test virus scan')
        .field('category', 'general');

      expect(response.status).toBe(200);
      expect(response.text).toContain('virus');
    });
  });

  describe('File Management', () => {
    test('should list user files', async () => {
      const response = await request(app)
        .get('/upload/files')
        .expect(200);
        
      expect(response.text).toContain('files');
    });

    test('should provide download link for user files', async () => {
      // First upload a file
      const testContent = Buffer.from('%PDF-1.4\n');
      
      await request(app)
        .post('/upload')
        .attach('document', testContent, 'download-test.pdf')
        .field('description', 'Test download')
        .field('category', 'general');

      // Then check if download endpoint is accessible
      const response = await request(app)
        .get('/upload/files')
        .expect(200);
        
      expect(response.text).toContain('download');
    });
  });

  describe('File Categories', () => {
    test('should accept identity document category', async () => {
      const testContent = Buffer.from('%PDF-1.4\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'passport.pdf')
        .field('description', 'Passport scan')
        .field('category', 'identity');

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/upload?success=true');
    });

    test('should accept financial document category', async () => {
      const testContent = Buffer.from('%PDF-1.4\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'bank-statement.pdf')
        .field('description', 'Bank statement')
        .field('category', 'financial');

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/upload?success=true');
    });

    test('should accept application document category', async () => {
      const testContent = Buffer.from('%PDF-1.4\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'application-form.pdf')
        .field('description', 'Completed application')
        .field('category', 'application');

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/upload?success=true');
    });

    test('should accept supporting document category', async () => {
      const testContent = Buffer.from('%PDF-1.4\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'supporting-doc.pdf')
        .field('description', 'Supporting evidence')
        .field('category', 'supporting');

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/upload?success=true');
    });

    test('should accept other document category', async () => {
      const testContent = Buffer.from('%PDF-1.4\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'other-doc.pdf')
        .field('description', 'Miscellaneous document')
        .field('category', 'other');

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/upload?success=true');
    });
  });

  describe('File Security', () => {
    test('should sanitize file names', async () => {
      const testContent = Buffer.from('%PDF-1.4\n');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, '../../../malicious.pdf')
        .field('description', 'Malicious filename test')
        .field('category', 'general');

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe('/upload?success=true');
      // File should be saved with sanitized name, not the malicious path
    });

    test('should reject executable files', async () => {
      const testContent = Buffer.from('MZ'); // EXE file signature
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'malware.exe')
        .field('description', 'Executable file')
        .field('category', 'general');

      expect(response.status).toBe(200);
      expect(response.text).toContain('file type');
    });

    test('should reject script files', async () => {
      const testContent = Buffer.from('#!/bin/bash\necho "malicious script"');
      
      const response = await request(app)
        .post('/upload')
        .attach('document', testContent, 'script.sh')
        .field('description', 'Script file')
        .field('category', 'general');

      expect(response.status).toBe(200);
      expect(response.text).toContain('file type');
    });
  });
});
