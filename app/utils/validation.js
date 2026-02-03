// Validation utilities
const validation = {
  email: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
  password: (password) => {
    // At least 8 characters, one uppercase, one lowercase, one number, and one special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#+])[a-zA-Z\d@$!%*?&#+]{8,}$/;
    return passwordRegex.test(password);
  },
  phone: (phone) => {
    // UK phone number format - mobile and landline
    const phoneRegex = /^(\+44\s?[17-9]\d{8,9}|0[17-9]\d{8,9}|\+44\s?[1-9]\d{8,9}|0[1-9]\d{8,9}|\(?0[17-9]\d{2,3}\)?\s?\d{3}\s?\d{3,4}|0800\s?\d{3}\s?\d{4})$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  },

  postcode: (postcode) => {
    // UK postcode format
    const postcodeRegex = /^[A-Z]{1,2}[0-9][A-Z0-9]?\s?[0-9][A-Z]{2}$/i;
    return postcodeRegex.test(postcode);
  },

  required: (value) => {
    return value && value.trim().length > 0;
  },

  minLength: (value, min) => {
    return value && value.length >= min;
  },

  maxLength: (value, max) => {
    return value && value.length <= max;
  },

  creditCard: (value) => {
    // Remove spaces and validate format
    const cleaned = value.replace(/\s/g, '');
    if (!/^\d{13,19}$/.test(cleaned)) return false;
    
    // Luhn algorithm
    let sum = 0;
    let isEven = false;
    
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i]);
      
      if (isEven) {
        digit *= 2;
        if (digit > 9) {
          digit -= 9;
        }
      }
      
      sum += digit;
      isEven = !isEven;
    }
    
    return sum % 10 === 0;
  },

  cvv: (value) => {
    return /^\d{3,4}$/.test(value);
  },
  amount: (value) => {
    if (!value || typeof value !== 'string') return false;
    
    // Check if it's a valid number format with at most 2 decimal places
    const amountRegex = /^\d+(\.\d{1,2})?$/;
    if (!amountRegex.test(value)) return false;
    
    const amount = parseFloat(value);
    return !isNaN(amount) && amount > 0 && amount <= 999999.99;
  },
  expiryDate: (month, year) => {
    const now = new Date();
    const expiry = new Date(year, month - 1);
    return expiry > now;
  },
  // Generate errors for simple field validation (used by tests)
  generateErrors: (data, fields) => {
    const errors = {};
    
    fields.forEach(field => {
      const value = data[field];
      
      switch (field) {
        case 'email':
          if (!value || !validation.email(value)) {
            errors.email = 'Enter a valid email address';
          }
          break;
          
        case 'password':
          if (!value || !validation.password(value)) {
            errors.password = 'Password must be at least 8 characters with uppercase, lowercase, number and special character';
          }
          break;
          
        case 'phone':
          if (!value || !validation.phone(value)) {
            errors.phone = 'Enter a valid UK phone number';
          }
          break;
          
        case 'postcode':
          if (!value || !validation.postcode(value)) {
            errors.postcode = 'Enter a valid UK postcode';
          }
          break;
      }
    });
    
    return errors;
  }
};

// Generate validation errors
const generateErrors = (data, rules) => {
  const errors = {};
  
  for (const [field, fieldRules] of Object.entries(rules)) {
    const value = data[field];
    
    for (const rule of fieldRules) {
      if (rule.type === 'required' && !validation.required(value)) {
        errors[field] = rule.message;
        break;
      }
      
      if (rule.type === 'email' && value && !validation.email(value)) {
        errors[field] = rule.message;
        break;
      }
      
      if (rule.type === 'password' && value && !validation.password(value)) {
        errors[field] = rule.message;
        break;
      }
      
      if (rule.type === 'phone' && value && !validation.phone(value)) {
        errors[field] = rule.message;
        break;
      }
      
      if (rule.type === 'postcode' && value && !validation.postcode(value)) {
        errors[field] = rule.message;
        break;
      }
      
      if (rule.type === 'minLength' && value && !validation.minLength(value, rule.value)) {
        errors[field] = rule.message;
        break;
      }
      
      if (rule.type === 'maxLength' && value && !validation.maxLength(value, rule.value)) {
        errors[field] = rule.message;
        break;
      }
      
      if (rule.type === 'match' && value !== data[rule.field]) {
        errors[field] = rule.message;
        break;
      }

      if (rule.type === 'creditCard' && value && !validation.creditCard(value)) {
        errors[field] = rule.message;
        break;
      }

      if (rule.type === 'cvv' && value && !validation.cvv(value)) {
        errors[field] = rule.message;
        break;
      }

      if (rule.type === 'amount' && value && !validation.amount(value)) {
        errors[field] = rule.message;
        break;
      }
    }
  }
  
  return errors;
};

// Validate payment form
const validatePaymentForm = (data) => {
  const rules = {
    cardNumber: [
      { type: 'required', message: 'Enter a card number' },
      { type: 'creditCard', message: 'Enter a valid card number' }
    ],
    expiryMonth: [
      { type: 'required', message: 'Enter the expiry month' }
    ],
    expiryYear: [
      { type: 'required', message: 'Enter the expiry year' }
    ],
    cvv: [
      { type: 'required', message: 'Enter the CVV' },
      { type: 'cvv', message: 'Enter a valid CVV' }
    ],
    cardholderName: [
      { type: 'required', message: 'Enter the name on card' },
      { type: 'minLength', value: 2, message: 'Cardholder name must be at least 2 characters' }
    ],
    amount: [
      { type: 'required', message: 'Enter an amount' },
      { type: 'amount', message: 'Enter a valid amount' }
    ],
    paymentType: [
      { type: 'required', message: 'Select a payment type' }
    ]
  };

  const errors = generateErrors(data, rules);

  // Additional validation for expiry date
  if (data.expiryMonth && data.expiryYear && !errors.expiryMonth && !errors.expiryYear) {
    if (!validation.expiryDate(parseInt(data.expiryMonth), parseInt(data.expiryYear))) {
      errors.expiryMonth = 'Card has expired';
    }
  }

  return errors;
};

// Validate contact form
const validateContactForm = (data) => {
  const rules = {
    name: [
      { type: 'required', message: 'Enter your full name' },
      { type: 'minLength', value: 2, message: 'Name must be at least 2 characters' }
    ],
    email: [
      { type: 'required', message: 'Enter your email address' },
      { type: 'email', message: 'Enter a valid email address' }
    ],
    subject: [
      { type: 'required', message: 'Enter a subject' },
      { type: 'maxLength', value: 100, message: 'Subject must be 100 characters or less' }
    ],
    category: [
      { type: 'required', message: 'Select a category' }
    ],
    priority: [
      { type: 'required', message: 'Select a priority level' }
    ],
    message: [
      { type: 'required', message: 'Enter your message' },
      { type: 'minLength', value: 10, message: 'Message must be at least 10 characters' },
      { type: 'maxLength', value: 1000, message: 'Message must be 1000 characters or less' }
    ]
  };

  return generateErrors(data, rules);
};

// Export individual validation functions for testing compatibility
const validateEmail = validation.email;
const validatePassword = validation.password;
const validatePhone = validation.phone;
const validatePostcode = validation.postcode;
const validateCreditCard = validation.creditCard;
const validateCVV = validation.cvv;
const validateAmount = validation.amount;

// Updated generateErrors function for simple field validation
const generateSimpleErrors = (data, fields) => {
  const errors = {};
  
  fields.forEach(field => {
    const value = data[field];
    
    switch (field) {
      case 'email':
        if (!value || !validateEmail(value)) {
          errors[field] = 'Enter a valid email address';
        }
        break;
      case 'password':
        if (!value || !validatePassword(value)) {
          errors[field] = 'Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character';
        }
        break;
      case 'phone':
        if (!value || !validatePhone(value)) {
          errors[field] = 'Enter a valid UK phone number';
        }
        break;
      case 'postcode':
        if (!value || !validatePostcode(value)) {
          errors[field] = 'Enter a valid UK postcode';
        }
        break;
      case 'creditCard':
        if (!value || !validateCreditCard(value)) {
          errors[field] = 'Enter a valid card number';
        }
        break;
      case 'cvv':
        if (!value || !validateCVV(value)) {
          errors[field] = 'Enter a valid CVV';
        }
        break;
      case 'amount':
        if (!value || !validateAmount(value)) {
          errors[field] = 'Enter a valid amount';
        }
        break;
    }
  });
  
  return errors;
};

module.exports = {
  validation,
  generateErrors,
  validatePaymentForm,
  validateContactForm,
  validateEmail,
  validatePassword,
  validatePhone,
  validatePostcode,
  validateCreditCard,
  validateCVV,
  validateAmount,
  generateSimpleErrors
};
