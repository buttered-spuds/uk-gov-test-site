// Tests for dataStore utility functions
const dataStore = require('../app/utils/dataStore');

describe('DataStore Utility', () => {
  beforeEach(() => {
    // Reset data before each test
    dataStore.resetData();
  });

  describe('User Management', () => {
    test('should add new user', () => {
      const userData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '07700900123',
        password: 'hashedpassword'
      };

      const user = dataStore.addUser(userData);
      
      expect(user).toHaveProperty('id');
      expect(user.email).toBe(userData.email);
      expect(user.firstName).toBe(userData.firstName);
      expect(user.createdAt).toBeInstanceOf(Date);
    });

    test('should find user by email', () => {
      const userData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '07700900123',
        password: 'hashedpassword'
      };

      dataStore.addUser(userData);
      const foundUser = dataStore.findUserByEmail('test@example.com');
      
      expect(foundUser).toBeTruthy();
      expect(foundUser.email).toBe('test@example.com');
    });

    test('should return null for non-existent user', () => {
      const foundUser = dataStore.findUserByEmail('nonexistent@example.com');
      expect(foundUser).toBeNull();
    });

    test('should update user profile', () => {
      const userData = {
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '07700900123',
        password: 'hashedpassword'
      };

      const user = dataStore.addUser(userData);
      
      const updatedData = {
        firstName: 'Updated',
        lastName: 'Name',
        phone: '07700900456'
      };

      const updatedUser = dataStore.updateUser(user.id, updatedData);
      
      expect(updatedUser.firstName).toBe('Updated');
      expect(updatedUser.lastName).toBe('Name');
      expect(updatedUser.phone).toBe('07700900456');
      expect(updatedUser.email).toBe('test@example.com'); // Should remain unchanged
    });
  });

  describe('Session Management', () => {
    test('should track failed login attempts', () => {
      const email = 'test@example.com';
      
      dataStore.incrementFailedAttempts(email);
      expect(dataStore.getFailedAttempts(email)).toBe(1);
      
      dataStore.incrementFailedAttempts(email);
      expect(dataStore.getFailedAttempts(email)).toBe(2);
    });

    test('should reset failed attempts', () => {
      const email = 'test@example.com';
      
      dataStore.incrementFailedAttempts(email);
      dataStore.incrementFailedAttempts(email);
      expect(dataStore.getFailedAttempts(email)).toBe(2);
      
      dataStore.resetFailedAttempts(email);
      expect(dataStore.getFailedAttempts(email)).toBe(0);
    });

    test('should check if account is locked', () => {
      const email = 'test@example.com';
      
      // Account should not be locked initially
      expect(dataStore.isAccountLocked(email)).toBe(false);
      
      // Lock account after 3 failed attempts
      dataStore.incrementFailedAttempts(email);
      dataStore.incrementFailedAttempts(email);
      dataStore.incrementFailedAttempts(email);
      
      expect(dataStore.isAccountLocked(email)).toBe(true);
    });
  });

  describe('Form Submissions', () => {
    test('should store form submission', () => {
      const formData = {
        name: 'Test User',
        email: 'test@example.com',
        message: 'Test message',
        category: 'General'
      };

      const submission = dataStore.addFormSubmission(formData);
      
      expect(submission).toHaveProperty('id');
      expect(submission.name).toBe(formData.name);
      expect(submission.submittedAt).toBeInstanceOf(Date);
    });

    test('should retrieve form submissions', () => {
      const formData1 = {
        name: 'User 1',
        email: 'user1@example.com',
        message: 'Message 1'
      };

      const formData2 = {
        name: 'User 2',
        email: 'user2@example.com',
        message: 'Message 2'
      };

      dataStore.addFormSubmission(formData1);
      dataStore.addFormSubmission(formData2);

      const submissions = dataStore.getFormSubmissions();
      expect(submissions).toHaveLength(2);
      expect(submissions[0].name).toBe('User 1');
      expect(submissions[1].name).toBe('User 2');
    });
  });

  describe('File Management', () => {
    test('should store file metadata', () => {
      const fileData = {
        originalName: 'test.pdf',
        filename: 'test-123.pdf',
        size: 1024,
        mimetype: 'application/pdf'
      };

      const file = dataStore.addFile('user123', fileData);
      
      expect(file).toHaveProperty('id');
      expect(file.userId).toBe('user123');
      expect(file.originalName).toBe('test.pdf');
      expect(file.uploadedAt).toBeInstanceOf(Date);
    });

    test('should retrieve user files', () => {
      const userId = 'user123';
      
      const fileData1 = {
        originalName: 'file1.pdf',
        filename: 'file1-123.pdf',
        size: 1024,
        mimetype: 'application/pdf'
      };

      const fileData2 = {
        originalName: 'file2.docx',
        filename: 'file2-456.docx',
        size: 2048,
        mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      };

      dataStore.addFile(userId, fileData1);
      dataStore.addFile(userId, fileData2);
      dataStore.addFile('otheruser', fileData1); // Different user

      const userFiles = dataStore.getUserFiles(userId);
      expect(userFiles).toHaveLength(2);
      expect(userFiles[0].originalName).toBe('file1.pdf');
      expect(userFiles[1].originalName).toBe('file2.docx');
    });

    test('should delete file', () => {
      const userId = 'user123';
      const fileData = {
        originalName: 'test.pdf',
        filename: 'test-123.pdf',
        size: 1024,
        mimetype: 'application/pdf'
      };

      const file = dataStore.addFile(userId, fileData);
      expect(dataStore.getUserFiles(userId)).toHaveLength(1);
      
      const deleted = dataStore.deleteFile(file.id, userId);
      expect(deleted).toBe(true);
      expect(dataStore.getUserFiles(userId)).toHaveLength(0);
    });

    test('should not delete file from different user', () => {
      const userId1 = 'user123';
      const userId2 = 'user456';
      
      const fileData = {
        originalName: 'test.pdf',
        filename: 'test-123.pdf',
        size: 1024,
        mimetype: 'application/pdf'
      };

      const file = dataStore.addFile(userId1, fileData);
      
      const deleted = dataStore.deleteFile(file.id, userId2);
      expect(deleted).toBe(false);
      expect(dataStore.getUserFiles(userId1)).toHaveLength(1);
    });
  });

  describe('Table Data', () => {
    test('should retrieve table data with pagination', () => {
      const data = dataStore.getTableData();
      
      expect(data).toHaveProperty('data');
      expect(data).toHaveProperty('total');
      expect(Array.isArray(data.data)).toBe(true);
      expect(typeof data.total).toBe('number');
    });

    test('should filter table data', () => {
      const filteredData = dataStore.getTableData(1, 10, 'name', 'John');
      
      expect(filteredData).toHaveProperty('data');
      expect(filteredData).toHaveProperty('total');
      
      // All filtered results should contain 'John' in the name
      filteredData.data.forEach(item => {
        expect(item.name.toLowerCase()).toContain('john');
      });
    });

    test('should sort table data', () => {
      const sortedData = dataStore.getTableData(1, 10, 'name');
      
      // Check if data is sorted by name
      for (let i = 1; i < sortedData.data.length; i++) {
        expect(sortedData.data[i].name >= sortedData.data[i-1].name).toBe(true);
      }
    });
  });

  describe('Payment Records', () => {
    test('should store payment record', () => {
      const paymentData = {
        amount: 25.50,
        reference: 'PAY123456',
        cardNumber: '**** **** **** 1111',
        status: 'completed'
      };

      const payment = dataStore.addPayment('user123', paymentData);
      
      expect(payment).toHaveProperty('id');
      expect(payment.userId).toBe('user123');
      expect(payment.amount).toBe(25.50);
      expect(payment.processedAt).toBeInstanceOf(Date);
    });

    test('should retrieve user payments', () => {
      const userId = 'user123';
      
      const payment1 = {
        amount: 25.50,
        reference: 'PAY123456',
        cardNumber: '**** **** **** 1111',
        status: 'completed'
      };

      const payment2 = {
        amount: 15.00,
        reference: 'PAY789012',
        cardNumber: '**** **** **** 2222',
        status: 'failed'
      };

      dataStore.addPayment(userId, payment1);
      dataStore.addPayment(userId, payment2);
      dataStore.addPayment('otheruser', payment1); // Different user

      const userPayments = dataStore.getUserPayments(userId);
      expect(userPayments).toHaveLength(2);
      expect(userPayments[0].amount).toBe(25.50);
      expect(userPayments[1].amount).toBe(15.00);
    });
  });

  describe('Data Reset', () => {
    test('should reset all data', () => {
      // Add some test data
      dataStore.addUser({
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phone: '07700900123',
        password: 'hashedpassword'
      });

      dataStore.addFormSubmission({
        name: 'Test User',
        email: 'test@example.com',
        message: 'Test message'
      });

      // Reset data
      dataStore.resetData();

      // Verify data is cleared
      expect(dataStore.findUserByEmail('test@example.com')).toBeNull();
      expect(dataStore.getFormSubmissions()).toHaveLength(0);
    });
  });
});
