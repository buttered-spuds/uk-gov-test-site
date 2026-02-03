// Tests for validation utility functions
const { validation, validateEmail, validatePassword, validatePhone, validatePostcode, validateCreditCard, validateCVV, validateAmount } = require('../app/utils/validation');

describe('Validation Utility', () => {
  describe('validateEmail', () => {
    test('should validate correct email addresses', () => {
      expect(validateEmail('user@example.com')).toBe(true);
      expect(validateEmail('test.email+tag@domain.co.uk')).toBe(true);
      expect(validateEmail('user123@subdomain.example.org')).toBe(true);
    });

    test('should reject invalid email addresses', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('@domain.com')).toBe(false);
      expect(validateEmail('user@')).toBe(false);
      expect(validateEmail('user@domain')).toBe(false);
      expect(validateEmail('')).toBe(false);
    });
  });

  describe('validatePassword', () => {
    test('should validate strong passwords', () => {
      expect(validatePassword('Password123!')).toBe(true);
      expect(validatePassword('MyStr0ng@Pass')).toBe(true);
      expect(validatePassword('Secure#789')).toBe(true);
    });

    test('should reject weak passwords', () => {
      expect(validatePassword('password')).toBe(false); // No uppercase, number, special char
      expect(validatePassword('Password')).toBe(false); // No number, special char
      expect(validatePassword('password123')).toBe(false); // No uppercase, special char
      expect(validatePassword('Password!')).toBe(false); // No number
      expect(validatePassword('Pass1!')).toBe(false); // Too short
      expect(validatePassword('')).toBe(false); // Empty
    });
  });

  describe('validatePhone', () => {
    test('should validate UK phone numbers', () => {
      expect(validatePhone('07700900123')).toBe(true);
      expect(validatePhone('01234567890')).toBe(true);
      expect(validatePhone('02071234567')).toBe(true);
      expect(validatePhone('+447700900123')).toBe(true);
      expect(validatePhone('0800 123 4567')).toBe(true);
    });

    test('should reject invalid phone numbers', () => {
      expect(validatePhone('123')).toBe(false);
      expect(validatePhone('abcdefghijk')).toBe(false);
      expect(validatePhone('123456789012345')).toBe(false);
      expect(validatePhone('')).toBe(false);
    });
  });

  describe('validatePostcode', () => {
    test('should validate UK postcodes', () => {
      expect(validatePostcode('SW1A 1AA')).toBe(true);
      expect(validatePostcode('M1 1AA')).toBe(true);
      expect(validatePostcode('B33 8TH')).toBe(true);
      expect(validatePostcode('W1A 0AX')).toBe(true);
      expect(validatePostcode('EC1A 1BB')).toBe(true);
    });

    test('should reject invalid postcodes', () => {
      expect(validatePostcode('INVALID')).toBe(false);
      expect(validatePostcode('12345')).toBe(false);
      expect(validatePostcode('ABC DEF')).toBe(false);
      expect(validatePostcode('')).toBe(false);
    });
  });

  describe('validateCreditCard', () => {
    test('should validate credit card numbers', () => {
      expect(validateCreditCard('4111111111111111')).toBe(true); // Valid Visa test number
      expect(validateCreditCard('5555555555554444')).toBe(true); // Valid Mastercard test number
      expect(validateCreditCard('378282246310005')).toBe(true); // Valid Amex test number
    });

    test('should reject invalid credit card numbers', () => {
      expect(validateCreditCard('1234567890123456')).toBe(false);
      expect(validateCreditCard('123')).toBe(false);
      expect(validateCreditCard('abcdefghijklmnop')).toBe(false);
      expect(validateCreditCard('')).toBe(false);
    });
  });

  describe('validateCVV', () => {
    test('should validate CVV codes', () => {
      expect(validateCVV('123')).toBe(true);
      expect(validateCVV('9876')).toBe(true); // 4 digits for Amex
    });

    test('should reject invalid CVV codes', () => {
      expect(validateCVV('12')).toBe(false);
      expect(validateCVV('12345')).toBe(false);
      expect(validateCVV('abc')).toBe(false);
      expect(validateCVV('')).toBe(false);
    });
  });

  describe('validateAmount', () => {
    test('should validate monetary amounts', () => {
      expect(validateAmount('10.50')).toBe(true);
      expect(validateAmount('100')).toBe(true);
      expect(validateAmount('0.01')).toBe(true);
      expect(validateAmount('999999.99')).toBe(true);
    });

    test('should reject invalid amounts', () => {
      expect(validateAmount('0')).toBe(false);
      expect(validateAmount('-10')).toBe(false);
      expect(validateAmount('abc')).toBe(false);
      expect(validateAmount('')).toBe(false);
      expect(validateAmount('10.123')).toBe(false); // Too many decimal places
    });
  });

  describe('generateErrors', () => {
    test('should generate appropriate error messages', () => {
      const data = {
        email: 'invalid-email',
        password: 'weak',
        phone: '123',
        postcode: 'INVALID'
      };

      const errors = validation.generateErrors(data, ['email', 'password', 'phone', 'postcode']);
      
      expect(errors.email).toBe('Enter a valid email address');
      expect(errors.password).toContain('Password must be at least 8 characters');
      expect(errors.phone).toBe('Enter a valid UK phone number');
      expect(errors.postcode).toBe('Enter a valid UK postcode');
    });

    test('should not generate errors for valid data', () => {
      const data = {
        email: 'user@example.com',
        password: 'Password123!',
        phone: '07700900123',
        postcode: 'SW1A 1AA'
      };

      const errors = validation.generateErrors(data, ['email', 'password', 'phone', 'postcode']);
      
      expect(Object.keys(errors)).toHaveLength(0);
    });
  });
});
