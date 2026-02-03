// In-memory data storage
const { auth } = require('./auth');
const users = new Map();
const sessions = new Map();
const loginAttempts = new Map();
const fines = new Map();
const applications = new Map();

// Initialize some sample data
const sampleFines = [
  { id: 1, type: 'Parking Ticket', amount: 60, status: 'Unpaid', date: '2025-05-20', reference: 'PT001' },
  { id: 2, type: 'Speed Camera', amount: 100, status: 'Paid', date: '2025-05-15', reference: 'SC002' },
  { id: 3, type: 'Parking Ticket', amount: 60, status: 'Unpaid', date: '2025-05-10', reference: 'PT003' },
  { id: 4, type: 'Bus Lane', amount: 80, status: 'Under Review', date: '2025-05-05', reference: 'BL004' },
  { id: 5, type: 'Parking Ticket', amount: 60, status: 'Paid', date: '2025-05-01', reference: 'PT005' }
];

const sampleApplications = [
  { id: 1, type: 'Passport Renewal', status: 'In Progress', date: '2025-05-18', reference: 'PR001' },
  { id: 2, type: 'Driving License', status: 'Approved', date: '2025-05-12', reference: 'DL002' },  { id: 3, type: 'Council Tax', status: 'Pending', date: '2025-05-08', reference: 'CT003' }
];

// Sample users for testing
const sampleUsers = [
  {
    id: 'user-sample-1',
    firstName: 'Test',
    lastName: 'User',
    email: 'user@example.com',
    password: auth.hashPassword('Password123!'),
    phone: '+44 7700 900000',
    role: 'user',
    createdAt: new Date()
  },
  {
    id: 'user-sample-2',
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@example.com',
    password: auth.hashPassword('Admin123!'),
    phone: '+44 7700 900001',
    role: 'admin',
    createdAt: new Date()
  },
  {
    id: 'user-sample-3',
    firstName: 'Locked',
    lastName: 'User',
    email: 'locked@example.com',
    password: auth.hashPassword('Locked123!'),
    phone: '+44 7700 900002',
    role: 'user',
    isLocked: true,
    createdAt: new Date()
  }
];

// Initialize data with sample data
const initializeData = () => {
  sampleFines.forEach(fine => fines.set(fine.id, fine));
  sampleApplications.forEach(app => applications.set(app.id, app));
  sampleUsers.forEach(user => users.set(user.id, user));
};

// Initialize data on startup
initializeData();

// Reset data store to initial state (for testing)
const resetData = () => {
  users.clear();
  sessions.clear();
  loginAttempts.clear();
  fines.clear();
  applications.clear();
  formSubmissions.clear();
  files.clear();
  payments.clear();
  initializeData();
};

// User management functions
const addUser = (userData) => {
  const user = {
    id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...userData,
    createdAt: new Date()
  };
  users.set(user.id, user);
  return user;
};

const findUserByEmail = (email) => {
  for (const user of users.values()) {
    if (user.email === email) {
      return user;
    }
  }
  return null;
};

const updateUser = (userId, updateData) => {
  const user = users.get(userId);
  if (user) {
    const updatedUser = { ...user, ...updateData };
    users.set(userId, updatedUser);
    return updatedUser;
  }
  return null;
};

// Session management functions
const incrementFailedAttempts = (email) => {
  const current = loginAttempts.get(email) || 0;
  loginAttempts.set(email, current + 1);
  return current + 1;
};

const getFailedAttempts = (email) => {
  return loginAttempts.get(email) || 0;
};

const resetFailedAttempts = (email) => {
  loginAttempts.delete(email);
};

const isAccountLocked = (email) => {
  return getFailedAttempts(email) >= 3;
};

// Form submission storage
const formSubmissions = new Map();
let submissionIdCounter = 1;

const addFormSubmission = (formData) => {
  const submission = {
    id: submissionIdCounter++,
    ...formData,
    submittedAt: new Date()
  };
  formSubmissions.set(submission.id, submission);
  return submission;
};

const getFormSubmissions = () => {
  return Array.from(formSubmissions.values());
};

// File storage
const files = new Map();
let fileIdCounter = 1;

const addFile = (userId, fileData) => {
  const file = {
    id: fileIdCounter++,
    userId,
    ...fileData,
    uploadedAt: new Date()
  };
  files.set(file.id, file);
  return file;
};

const getUserFiles = (userId) => {
  return Array.from(files.values()).filter(file => file.userId === userId);
};

const deleteFile = (fileId, userId) => {
  const file = files.get(fileId);
  if (file && file.userId === userId) {
    files.delete(fileId);
    return true;
  }
  return false;
};

// Table data for data table page
const generateTableData = () => {
  const data = [];
  const statuses = ['Active', 'Pending', 'Completed', 'Cancelled'];
  const departments = ['Health', 'Education', 'Transport', 'Environment', 'Social'];
  
  for (let i = 1; i <= 100; i++) {
    data.push({
      id: i,
      name: `John Smith ${i}`,
      email: `user${i}@example.com`,
      department: departments[Math.floor(Math.random() * departments.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      dateJoined: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0]
    });
  }
  return data;
};

const tableData = generateTableData();

const getTableData = (page = 1, limit = 10, sortBy = 'name', filter = '') => {
  let filteredData = tableData;
  
  if (filter) {
    filteredData = tableData.filter(item => 
      item.name.toLowerCase().includes(filter.toLowerCase()) ||
      item.email.toLowerCase().includes(filter.toLowerCase()) ||
      item.department.toLowerCase().includes(filter.toLowerCase())
    );
  }
  
  // Sort data
  filteredData.sort((a, b) => {
    if (a[sortBy] < b[sortBy]) return -1;
    if (a[sortBy] > b[sortBy]) return 1;
    return 0;
  });
  
  // Paginate
  const start = (page - 1) * limit;
  const end = start + limit;
  
  return {
    data: filteredData.slice(start, end),
    total: filteredData.length
  };
};

// Payment storage
const payments = new Map();
let paymentIdCounter = 1;

const addPayment = (userId, paymentData) => {
  const payment = {
    id: paymentIdCounter++,
    userId,
    ...paymentData,
    processedAt: new Date()
  };
  payments.set(payment.id, payment);
  return payment;
};

const getUserPayments = (userId) => {
  return Array.from(payments.values()).filter(payment => payment.userId === userId);
};

module.exports = {
  users,
  loginAttempts,
  fines,
  applications,
  getDataStore: () => ({ 
    users, 
    fines: Array.from(fines.values()), 
    applications: Array.from(applications.values()) 
  }),
  resetData,
  addUser,
  findUserByEmail,
  updateUser,
  incrementFailedAttempts,
  getFailedAttempts,
  resetFailedAttempts,
  isAccountLocked,
  addFormSubmission,
  getFormSubmissions,
  addFile,
  getUserFiles,
  deleteFile,
  getTableData,
  addPayment,
  getUserPayments
};
