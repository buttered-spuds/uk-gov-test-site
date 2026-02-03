const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

// GET /contact - Display contact form
router.get('/', contactController.getContactForm);

// POST /contact - Submit contact form
router.post('/', contactController.submitContactForm);

// GET /help - Display help center
router.get('/help', contactController.getHelp);

// GET /help/article/:slug - Display help article
router.get('/help/article/:slug', contactController.getHelpArticle);

// POST /help/feedback - Submit help feedback
router.post('/help/feedback', contactController.submitHelpFeedback);

module.exports = router;