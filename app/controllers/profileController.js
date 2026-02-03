const { users } = require('../utils/dataStore');
const { generateErrors } = require('../utils/validation');

const profileController = {
  // GET /profile
  show: (req, res) => {
    if (!req.session.user) {
      return res.redirect('/login');
    }

    const user = users.get(req.session.user.id);
    
    res.render('profile/index', {
      title: 'Your Profile - UK Government',
      user: req.session.user,
      profile: user,
      errors: {},
      success: req.query.updated === 'true'
    });
  },

  // POST /profile
  update: (req, res) => {
    if (!req.session.user) {
      return res.redirect('/login');
    }

    const { name, email, phone, address_line1, address_line2, city, postcode } = req.body;
    
    const rules = {
      name: [
        { type: 'required', message: 'Enter your full name' },
        { type: 'minLength', value: 2, message: 'Name must be at least 2 characters' }
      ],
      email: [
        { type: 'required', message: 'Enter your email address' },
        { type: 'email', message: 'Enter a valid email address' }
      ],
      phone: [
        { type: 'phone', message: 'Enter a valid UK phone number' }
      ],
      postcode: [
        { type: 'postcode', message: 'Enter a valid UK postcode' }
      ]
    };

    const errors = generateErrors(req.body, rules);

    // Check if email is taken by another user
    const existingUser = Array.from(users.values()).find(u => 
      u.email === email && u.id !== req.session.user.id
    );
    if (existingUser) {
      errors.email = 'Email address already in use by another account';
    }

    const user = users.get(req.session.user.id);

    if (Object.keys(errors).length > 0) {
      return res.render('profile/index', {
        title: 'Your Profile - UK Government',
        user: req.session.user,
        profile: {
          ...user,
          name,
          email,
          phone,
          address: {
            line1: address_line1,
            line2: address_line2,
            city,
            postcode
          }
        },
        errors,
        success: false
      });
    }

    // Update user
    const updatedUser = {
      ...user,
      name,
      email,
      phone,
      address: {
        line1: address_line1,
        line2: address_line2,
        city,
        postcode
      }
    };

    users.set(req.session.user.id, updatedUser);
    
    // Update session
    req.session.user.name = name;
    req.session.user.email = email;

    res.redirect('/profile?updated=true');
  }
};

module.exports = profileController;
