const crypto = require('crypto');

// Authentication utilities
const auth = {
  generateToken: () => {
    return crypto.randomBytes(32).toString('hex');
  },

  generateSessionId: () => {
    return crypto.randomBytes(16).toString('hex');
  },

  hashPassword: (password) => {
    // In a real app, use bcrypt
    return crypto.createHash('sha256').update(password).digest('hex');
  },

  verifyPassword: (password, hash) => {
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');
    return passwordHash === hash;
  },

  generateReferenceNumber: (prefix = 'REF') => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  }
};

// Account locking utilities
const accountLocking = {
  MAX_ATTEMPTS: 3,
  LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes

  isAccountLocked: (email, loginAttempts) => {
    const attempts = loginAttempts.get(email);
    if (!attempts) return false;
    
    const now = Date.now();
    if (attempts.count >= accountLocking.MAX_ATTEMPTS) {
      if (now - attempts.lastAttempt < accountLocking.LOCKOUT_DURATION) {
        return true;
      } else {
        // Reset attempts after lockout period
        loginAttempts.delete(email);
        return false;
      }
    }
    
    return false;
  },

  recordFailedAttempt: (email, loginAttempts) => {
    const now = Date.now();
    const attempts = loginAttempts.get(email) || { count: 0, lastAttempt: now };
    
    // Reset counter if more than 1 hour has passed
    if (now - attempts.lastAttempt > 60 * 60 * 1000) {
      attempts.count = 1;
    } else {
      attempts.count++;
    }
    
    attempts.lastAttempt = now;
    loginAttempts.set(email, attempts);
  },

  clearAttempts: (email, loginAttempts) => {
    loginAttempts.delete(email);
  },
  getRemainingLockTime: (email, loginAttempts) => {
    const attempts = loginAttempts.get(email);
    if (!attempts) return 0;
    
    const now = Date.now();
    const timeElapsed = now - attempts.lastAttempt;
    const remaining = accountLocking.LOCKOUT_DURATION - timeElapsed;
    
    return Math.max(0, Math.ceil(remaining / 1000 / 60)); // Return minutes
  }
};

// Middleware for requiring authentication
const requireAuth = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  } else {
    res.redirect('/login');
  }
};

module.exports = {
  auth,
  accountLocking,
  requireAuth
};
