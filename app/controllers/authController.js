const { users, loginAttempts } = require('../utils/dataStore');
const { validation } = require('../utils/validation');
const { auth, accountLocking } = require('../utils/auth');

const authController = {  // GET /login
  showLogin: (req, res) => {
    res.render('auth/login', {
      title: 'Sign In - UK Government',
      user: req.session.user,
      error: null,
      errors: {},
      formData: {}
    });
  },

  // POST /login
  processLogin: (req, res) => {
    const { email, password } = req.body;
    const errors = {};    // Basic validation
    if (!email) errors.email = 'Enter your email address';
    else if (!validation.email(email)) errors.email = 'Enter a valid email address';
    if (!password) errors.password = 'Enter your password';

    if (Object.keys(errors).length > 0) {
      return res.render('auth/login', {
        title: 'Sign In - UK Government',
        user: null,
        errors,
        formData: { email }
      });
    }

    // Check if account is locked
    if (accountLocking.isAccountLocked(email, loginAttempts)) {
      const remainingTime = accountLocking.getRemainingLockTime(email, loginAttempts);      return res.render('auth/login', {
        title: 'Sign In - UK Government',
        user: null,
        errors: { email: `Account locked due to too many failed attempts. Try again in ${remainingTime} minutes.` },
        formData: { email }
      });
    }    // Find user
    const user = Array.from(users.values()).find(u => u.email === email);
    
    if (!user || !auth.verifyPassword(password, user.password)) {
      accountLocking.recordFailedAttempt(email, loginAttempts);
      
      // Check if account is now locked after this failed attempt
      if (accountLocking.isAccountLocked(email, loginAttempts)) {
        const remainingTime = accountLocking.getRemainingLockTime(email, loginAttempts);
        return res.render('auth/login', {
          title: 'Sign In - UK Government',
          user: null,
          errors: { email: `Account locked due to too many failed attempts. Try again in ${remainingTime} minutes.` },
          formData: { email }
        });
      }
      
      return res.render('auth/login', {
        title: 'Sign In - UK Government',
        user: null,
        errors: { email: 'Invalid email or password' },
        formData: { email }
      });
    }

    // Clear login attempts on successful login
    accountLocking.clearAttempts(email, loginAttempts);    // Create session
    req.session.user = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email
    };
    req.session.token = auth.generateToken();

    res.redirect('/dashboard');
  },

  // GET /register
  showRegister: (req, res) => {
    res.render('auth/register', {
      title: 'Create Account - UK Government',
      user: req.session.user,
      errors: {},
      formData: {}
    });
  },
  // POST /register
  processRegister: (req, res) => {
    const { firstName, lastName, email, password, confirmPassword, acceptTerms, phone } = req.body;

    // Basic validation
    const errors = {};
    
    if (!firstName) errors.firstName = 'Enter your first name';
    if (!lastName) errors.lastName = 'Enter your last name';
    if (!email) errors.email = 'Enter your email address';
    else if (!validation.email(email)) errors.email = 'Enter a valid email address';
    
    if (!password) errors.password = 'Enter a password';
    else if (!validation.password(password)) {
      errors.password = 'Password must be at least 8 characters with uppercase, lowercase, number and special character';
    }
    
    if (!confirmPassword) errors.confirmPassword = 'Confirm your password';
    else if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
    
    if (!acceptTerms) errors.acceptTerms = 'You must accept the terms and conditions';

    // Check if email already exists
    const existingUser = Array.from(users.values()).find(u => u.email === email);
    if (existingUser) {
      errors.email = 'Email address already in use';
    }

    if (Object.keys(errors).length > 0) {
      return res.render('auth/register', {
        title: 'Create Account - UK Government',
        user: null,
        errors,
        formData: { firstName, lastName, email, phone }
      });
    }

    // Create new user
    const userId = users.size + 1;
    const newUser = {
      id: userId,
      firstName,
      lastName,
      email,
      password: auth.hashPassword(password),
      phone: phone || '',
      address: {
        line1: '',
        line2: '',
        city: '',
        postcode: ''
      },
      createdAt: new Date()
    };

    users.set(userId, newUser);

    // Auto-login after registration
    req.session.user = {
      id: newUser.id,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      email: newUser.email
    };
    req.session.token = auth.generateToken();

    res.redirect('/dashboard');
  },

  // POST /logout
  logout: (req, res) => {
    req.session.destroy();
    res.redirect('/login?logout=true');
  }
};

module.exports = authController;
