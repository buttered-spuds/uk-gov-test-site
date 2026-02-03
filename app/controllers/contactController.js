// Controller for contact and help functionality
const { validateContactForm } = require('../utils/validation');

/**
 * Display contact form
 */
exports.getContactForm = (req, res) => {
  res.render('contact/index', {
    title: 'Contact Us',
    user: req.session.user,
    errors: {},
    formData: {},
    success: false,
    successMessage: null
  });
};

/**
 * Process contact form submission
 */
exports.submitContactForm = (req, res) => {
  const { name, email, phone, subject, category, priority, message, rating } = req.body;

  // Validate form data
  const errors = validateContactForm(req.body);

  if (Object.keys(errors).length > 0) {    return res.render('contact/index', {
      title: 'Contact Us',
      user: req.session.user,
      errors,
      formData: req.body,
      success: false,
      successMessage: null
    });
  }

  // Create contact record (in real app, this would go to database)
  const contactRecord = {
    id: Date.now().toString(),
    name,
    email,
    phone,
    subject,
    category,
    priority,
    message,
    rating: rating ? parseInt(rating) : null,
    status: 'New',
    submissionDate: new Date().toISOString(),
    userId: req.session.user?.id || null,
    responseDate: null,
    assignedTo: null
  };

  // Store in session for demo purposes
  if (!req.session.contactSubmissions) {
    req.session.contactSubmissions = [];
  }
  req.session.contactSubmissions.push(contactRecord);

  // Generate reference number
  const referenceNumber = `CON${Date.now()}`;
  res.render('contact/index', {
    title: 'Contact Us',
    user: req.session.user,
    errors: {},
    formData: {},
    success: true,
    successMessage: `Thank you for contacting us! Your message has been submitted. Reference number: ${referenceNumber}`,
    referenceNumber: referenceNumber
  });
};

/**
 * Get help content
 */
exports.getHelp = (req, res) => {
  const helpTopics = [
    {
      id: 'account',
      title: 'Account Management',
      description: 'Help with creating, managing, and securing your account',
      articles: [
        { title: 'How to create an account', url: '/help/create-account' },
        { title: 'Forgot your password?', url: '/help/forgot-password' },
        { title: 'Update your profile', url: '/help/update-profile' },
        { title: 'Account security tips', url: '/help/security-tips' }
      ]
    },
    {
      id: 'payments',
      title: 'Payments and Billing',
      description: 'Information about making payments and billing queries',
      articles: [
        { title: 'How to make a payment', url: '/help/make-payment' },
        { title: 'Accepted payment methods', url: '/help/payment-methods' },
        { title: 'Payment failed - what to do', url: '/help/payment-failed' },
        { title: 'Refund policy', url: '/help/refunds' }
      ]
    },
    {
      id: 'applications',
      title: 'Applications and Forms',
      description: 'Help with completing and submitting applications',
      articles: [
        { title: 'How to complete an application', url: '/help/complete-application' },
        { title: 'Required documents', url: '/help/required-documents' },
        { title: 'Application status', url: '/help/application-status' },
        { title: 'Appeal a decision', url: '/help/appeals' }
      ]
    },
    {
      id: 'technical',
      title: 'Technical Support',
      description: 'Help with website issues and accessibility',
      articles: [
        { title: 'Browser compatibility', url: '/help/browser-support' },
        { title: 'Accessibility features', url: '/help/accessibility' },
        { title: 'File upload issues', url: '/help/file-upload' },
        { title: 'Session timeout', url: '/help/session-timeout' }
      ]
    }
  ];

  res.render('help/index', {
    title: 'Help Center',
    user: req.session.user,
    helpTopics
  });
};

/**
 * Get specific help article
 */
exports.getHelpArticle = (req, res) => {
  const articleId = req.params.slug;
  const article = getHelpArticle(articleId);

  if (!article) {
    return res.status(404).render('error', {
      title: 'Help Article Not Found',
      user: req.session.user,
      error: {
        status: 404,
        message: 'The help article you requested could not be found.'
      }
    });
  }

  res.render('help/article', {
    title: article.title,
    user: req.session.user,
    article
  });
};

/**
 * Submit help feedback
 */
exports.submitHelpFeedback = (req, res) => {
  const { articleId, rating, feedback, helpful } = req.body;
  
  // Create feedback record (in real app, this would go to database)
  const feedbackRecord = {
    id: Date.now().toString(),
    articleId,
    rating: rating ? parseInt(rating) : null,
    feedback: feedback || '',
    helpful: helpful === 'yes',
    submissionDate: new Date().toISOString(),
    userId: req.session.user?.id || null
  };

  // Store in session for demo purposes
  if (!req.session.helpFeedback) {
    req.session.helpFeedback = [];
  }
  req.session.helpFeedback.push(feedbackRecord);

  // Return JSON response for AJAX requests
  if (req.xhr || req.headers.accept.indexOf('json') > -1) {
    return res.json({ 
      success: true, 
      message: 'Thank you for your feedback!' 
    });
  }

  // For non-AJAX requests, redirect back to the article
  res.redirect(`/help/article/${articleId}?feedback=submitted`);
};

/**
 * Get help article content (demo data)
 */
function getHelpArticle(id) {
  const articles = {
    'create-account': {
      title: 'How to create an account',
      content: `
        <h2>Creating Your Account</h2>
        <p>Follow these steps to create your government portal account:</p>
        <ol>
          <li>Click the "Register" link on the login page</li>
          <li>Fill in your personal details including name, email, and phone number</li>
          <li>Choose a strong password that includes uppercase, lowercase, numbers, and symbols</li>
          <li>Verify your email address by clicking the link sent to your inbox</li>
          <li>Complete your profile with additional required information</li>
        </ol>
        <h3>Password Requirements</h3>
        <ul>
          <li>Minimum 8 characters long</li>
          <li>At least one uppercase letter</li>
          <li>At least one lowercase letter</li>
          <li>At least one number</li>
          <li>At least one special character</li>
        </ul>
      `,
      lastUpdated: '2024-12-15'
    },
    'make-payment': {
      title: 'How to make a payment',
      content: `
        <h2>Making a Payment</h2>
        <p>You can make payments for fines, fees, and services through our secure payment portal:</p>
        <ol>
          <li>Log in to your account</li>
          <li>Navigate to the "Payments" section</li>
          <li>Select the type of payment you wish to make</li>
          <li>Enter the payment amount and reference number (if applicable)</li>
          <li>Provide your payment card details</li>
          <li>Review and confirm your payment</li>
        </ol>
        <h3>Security</h3>
        <p>All payments are processed through secure, encrypted connections. We do not store your payment card details.</p>
      `,
      lastUpdated: '2024-12-15'
    },
    'accessibility': {
      title: 'Accessibility features',
      content: `
        <h2>Accessibility Features</h2>
        <p>Our website is designed to be accessible to all users. We provide:</p>
        <ul>
          <li>Keyboard navigation support</li>
          <li>Screen reader compatibility</li>
          <li>High contrast mode</li>
          <li>Adjustable text sizes</li>
          <li>Alternative text for images</li>
          <li>Clear heading structure</li>
          <li>Focus indicators</li>
        </ul>
        <h3>Keyboard Shortcuts</h3>
        <ul>
          <li><kbd>Tab</kbd> - Navigate forward through interactive elements</li>
          <li><kbd>Shift + Tab</kbd> - Navigate backward</li>
          <li><kbd>Enter</kbd> or <kbd>Space</kbd> - Activate buttons and links</li>
          <li><kbd>Escape</kbd> - Close modal dialogs</li>
        </ul>
      `,
      lastUpdated: '2024-12-15'
    }
  };

  return articles[id] || null;
}
