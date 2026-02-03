// Controller for data table functionality
const { getDataStore } = require('../utils/dataStore');
const dataTableUtils = require('../utils/dataTable');

/**
 * Display data table with sorting, filtering, and pagination
 */
exports.getDataTable = (req, res) => {
  const { fines, applications } = getDataStore();
  
  // Determine which dataset to use
  const dataType = req.query.type || 'fines';
  let data = dataType === 'applications' ? applications : fines;
  
  // Get query parameters
  const {
    sort = 'id',
    order = 'asc',
    filter = '',
    filterField = 'all',
    page = 1,
    limit = 10
  } = req.query;
  
  // Build filters object for the template
  const filters = {
    type: req.query.type || '',
    status: req.query.status || '',
    search: filter
  };
  
  // Apply filtering
  if (filter && filter.trim()) {
    data = data.filter(item => {
      const searchValue = filter.toLowerCase();
      return Object.values(item).some(value => 
        value && value.toString().toLowerCase().includes(searchValue)
      );
    });
  }
  
  // Apply status filter
  if (req.query.status) {
    data = data.filter(item => item.status === req.query.status);
  }
  
  // Apply sorting
  data = dataTableUtils.sortData(data, sort, order);
  
  // Apply pagination
  const paginationResult = dataTableUtils.paginateData(data, parseInt(page), parseInt(limit));
  
  // Get unique values for filter dropdowns
  const filterOptions = getFilterOptions(dataType === 'applications' ? applications : fines);
  
  res.render('dataTable/index', {
    title: 'Data Table',
    user: req.session.user,
    data: paginationResult.data,
    pagination: paginationResult.pagination,
    currentSort: sort,
    currentOrder: order,
    currentFilter: filter,
    currentFilterField: filterField,
    currentDataType: dataType,
    sortBy: sort,
    sortOrder: order,
    filters,
    filterOptions,
    totalItems: paginationResult.pagination.totalItems
  });
};

/**
 * API endpoint for data table (for AJAX requests)
 */
exports.getDataTableAPI = (req, res) => {
  try {
    const { fines, applications } = getDataStore();
    
    // Determine which dataset to use
    const dataType = req.query.type || 'fines';
    let data = dataType === 'applications' ? applications : fines;
    
    // Get query parameters
    const {
      sort = 'id',
      order = 'asc',
      filter = '',
      filterField = 'all',
      page = 1,
      limit = 10
    } = req.query;
      // Apply filtering
    if (filter && filter.trim()) {
      data = data.filter(item => {
        const searchValue = filter.toLowerCase();
        return Object.values(item).some(value => 
          value && value.toString().toLowerCase().includes(searchValue)
        );
      });
    }
    
    // Apply sorting
    data = dataTableUtils.sortData(data, sort, order);
    
    // Apply pagination
    const paginationResult = dataTableUtils.paginateData(data, parseInt(page), parseInt(limit));
      res.json({
      success: true,
      data: paginationResult.data,
      pagination: paginationResult.pagination,
      totalItems: paginationResult.pagination.totalItems,
      currentPage: parseInt(page),
      totalPages: paginationResult.pagination.total
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch data'
    });
  }
};

/**
 * Get details for a specific record
 */
exports.getRecordDetails = (req, res) => {
  try {
    const recordId = parseInt(req.params.id);
    const { fines, applications } = getDataStore();
    
    // Search in both datasets
    let record = fines.find(item => item.id === recordId);
    let recordType = 'fine';
    
    if (!record) {
      record = applications.find(item => item.id === recordId);
      recordType = 'application';
    }
      if (!record) {
      return res.status(404).render('error', {
        title: 'Record Not Found',
        user: req.session.user,
        statusCode: 404,
        error: {
          status: 404,
          message: 'The record you requested could not be found.'
        }
      });
    }
    
    // Render the details page
    res.render('dataTable/details', {
      title: `${record.type} Details`,
      user: req.session.user,
      record,
      recordType
    });
    
  } catch (error) {
    console.error('Error fetching record details:', error);
    res.status(500).render('error', {
      title: 'Server Error',
      user: req.session.user,
      error: {
        status: 500,
        message: 'An error occurred while fetching record details.'
      }
    });
  }
};

/**
 * Get unique values for filter dropdowns
 */
function getFilterOptions(data) {
  const options = {
    status: [...new Set(data.map(item => item.status))],
    type: [...new Set(data.map(item => item.type || item.applicationType))]
  };
  
  // Add additional fields based on data structure
  if (data.length > 0) {
    const firstItem = data[0];
    if (firstItem.location) {
      options.location = [...new Set(data.map(item => item.location))];
    }
    if (firstItem.department) {
      options.department = [...new Set(data.map(item => item.department))];
    }
  }
  
  return options;
}
