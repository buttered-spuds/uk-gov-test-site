const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

// GET /contact
router.get('/', contactController.getContactForm);

// POST /contact
router.post('/', contactController.submitContactForm);

// GET /help
router.get('/help', contactController.getHelp);

// GET /help/:id
router.get('/help/:id', contactController.getHelpArticle);

module.exports = router;
