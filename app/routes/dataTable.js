const express = require('express');
const router = express.Router();
const dataTableController = require('../controllers/dataTableController');
const { requireAuth } = require('../utils/auth');

// GET /data-table
router.get('/', requireAuth, dataTableController.getDataTable);

// GET /data-table/api - API endpoint for AJAX requests (must come before /:id)
router.get('/api', requireAuth, dataTableController.getDataTableAPI);

// GET /data-table/:id - View details for a specific record
router.get('/:id', requireAuth, dataTableController.getRecordDetails);
module.exports = router;
