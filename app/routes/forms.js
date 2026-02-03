const express = require('express');
const router = express.Router();
const { generateErrors } = require('../utils/validation');

// GET /forms
router.get('/', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  res.render('forms/playground', {
    title: 'Forms Playground - UK Government',
    user: req.session.user,
    errors: {},
    formData: {},
    success: false
  });
});

// POST /forms
router.post('/', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  const {
    full_name,
    email,
    phone,
    date_of_birth,
    gender,
    nationality,
    employment_status,
    annual_income,
    contact_preference,
    newsletter,
    terms,
    comments
  } = req.body;

  const rules = {
    full_name: [
      { type: 'required', message: 'Enter your full name' }
    ],
    email: [
      { type: 'required', message: 'Enter your email address' },
      { type: 'email', message: 'Enter a valid email address' }
    ],
    phone: [
      { type: 'required', message: 'Enter your phone number' },
      { type: 'phone', message: 'Enter a valid UK phone number' }
    ],
    date_of_birth: [
      { type: 'required', message: 'Enter your date of birth' }
    ],
    gender: [
      { type: 'required', message: 'Select your gender' }
    ],
    nationality: [
      { type: 'required', message: 'Select your nationality' }
    ],
    employment_status: [
      { type: 'required', message: 'Select your employment status' }
    ],
    contact_preference: [
      { type: 'required', message: 'Select your preferred contact method' }
    ],
    terms: [
      { type: 'required', message: 'You must accept the terms and conditions' }
    ]
  };

  const errors = generateErrors(req.body, rules);

  // Custom validation for date of birth
  if (date_of_birth) {
    const dob = new Date(date_of_birth);
    const today = new Date();
    const age = today.getFullYear() - dob.getFullYear();
    
    if (age < 16) {
      errors.date_of_birth = 'You must be at least 16 years old';
    } else if (age > 120) {
      errors.date_of_birth = 'Please enter a valid date of birth';
    }
  }

  // Custom validation for annual income
  if (annual_income && (isNaN(annual_income) || annual_income < 0)) {
    errors.annual_income = 'Enter a valid annual income';
  }

  if (Object.keys(errors).length > 0) {
    return res.render('forms/playground', {
      title: 'Forms Playground - UK Government',
      user: req.session.user,
      errors,
      formData: req.body,
      success: false
    });
  }

  // Success
  res.render('forms/playground', {
    title: 'Forms Playground - UK Government',
    user: req.session.user,
    errors: {},
    formData: {},
    success: true
  });
});

module.exports = router;
