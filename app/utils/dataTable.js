// Sorting and filtering utilities for data tables
const dataTableUtils = {
  sortData: (data, sortBy, sortOrder = 'asc') => {
    return [...data].sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      
      // Handle different data types
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      
      if (typeof aVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }
      
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  },

  filterData: (data, filters) => {
    return data.filter(item => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value || value === '') return true;
        
        const itemValue = item[key];
        if (typeof itemValue === 'string') {
          return itemValue.toLowerCase().includes(value.toLowerCase());
        }
        
        return itemValue === value;
      });
    });
  },

  paginateData: (data, page = 1, limit = 10) => {
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    return {
      data: data.slice(startIndex, endIndex),
      pagination: {
        current: page,
        total: Math.ceil(data.length / limit),
        hasNext: endIndex < data.length,
        hasPrev: startIndex > 0,
        totalItems: data.length
      }
    };
  },

  generateTableData: (baseData, filters = {}, sortBy = 'id', sortOrder = 'asc', page = 1, limit = 10) => {
    let processedData = [...baseData];
    
    // Apply filters
    if (Object.keys(filters).length > 0) {
      processedData = dataTableUtils.filterData(processedData, filters);
    }
    
    // Apply sorting
    processedData = dataTableUtils.sortData(processedData, sortBy, sortOrder);
    
    // Apply pagination
    return dataTableUtils.paginateData(processedData, page, limit);
  }
};

module.exports = dataTableUtils;
