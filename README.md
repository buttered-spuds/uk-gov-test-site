# UK Government v1 Playground

A comprehensive test site that simulates a realistic UK government portal for QA engineers, automation testers, and developers to practice testing scenarios. Built with Node.js, Express, and EJS templating.

## 🎯 Purpose

This application provides a realistic testing environment that mirrors common patterns found in UK government digital services. It's designed for:

- **QA Engineers**: Practice manual testing scenarios
- **Automation Engineers**: Develop and test automation frameworks
- **Accessibility Testers**: Validate WCAG compliance and screen reader compatibility
- **Security Testers**: Explore common web application vulnerabilities in a safe environment
- **Developers**: Learn government design patterns and best practices

## ✨ Features

### Core Functionality
- **Authentication System**: Registration, login, logout, session management
- **User Profiles**: Personal information management with validation
- **File Upload System**: Document upload with virus scanning simulation
- **Payment Processing**: Simulated payment scenarios with various outcomes
- **Data Tables**: Sortable, filterable tables with pagination and AJAX
- **Contact System**: Help center with articles and contact forms
- **Session Management**: Automatic timeout and security features

### Testing Scenarios
- **Form Validation**: Client-side and server-side validation testing
- **Error Handling**: 404, 500, and custom error page testing
- **Accessibility**: Full WCAG 2.1 AA compliance for screen reader testing
- **Security**: Account locking, password policies, CSRF protection
- **File Handling**: Upload limits, type restrictions, virus scan simulation
- **Payment Testing**: Multiple payment scenarios based on card numbers

### Technical Features
- **Responsive Design**: Mobile-first approach with GOV.UK Design System patterns
- **Server-Side Rendering**: EJS templates for fast page loads
- **Session Storage**: In-memory session management
- **API Endpoints**: RESTful APIs for AJAX testing
- **Comprehensive Testing**: Jest unit tests for all controllers and utilities

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm 9+

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ukgov-test-site
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the application**
   ```bash
   npm start
   ```

4. **Access the application**
   - Open your browser to `http://localhost:3000`
   - Default test account: `user@example.com` / `Password123!`

### Development Mode

```bash
npm run dev
```
Uses nodemon for automatic restarts on file changes.

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📋 Test Data & Scenarios

### User Accounts
| Email | Password | Purpose |
|-------|----------|---------|
| `user@example.com` | `Password123!` | Standard user account |
| `admin@example.com` | `Admin123!` | Administrator account |
| `locked@example.com` | `Locked123!` | Pre-locked account for testing |

### Payment Testing
Test different payment scenarios using these card number endings:

| Card Ending | Scenario | Expected Result |
|-------------|----------|-----------------|
| 1111 | Successful payment | Payment processed |
| 1112 | Payment declined | Card declined |
| 1113 | Insufficient funds | Insufficient funds error |
| 1114 | Processing error | System error |
| 1115 | Expired card | Card expired |
| 1116 | Suspected fraud | Fraud prevention triggered |
| 1117 | 3D Secure required | Additional authentication |

Example test card: `4111111111111111` (Visa)

### File Upload Testing
- **Maximum file size**: 10MB
- **Allowed types**: PDF, DOC, DOCX, JPG, PNG, GIF
- **Required fields**: Document type selection and file upload
- **Virus simulation**: Files with 'virus' in filename trigger scan failure
- **Security testing**: Path traversal and executable file rejection
- **Validation**: Server-side validation with user-friendly error messages

### Session & Security Testing
- **Account locking**: 3 failed login attempts
- **Session timeout**: 30 minutes of inactivity
- **Password requirements**: 8+ chars, uppercase, lowercase, number, special character
- **CSRF protection**: Form tokens required for state-changing operations

## 🏗️ Project Structure

```
ukgov-test-site/
├── app/
│   ├── controllers/          # Business logic controllers
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── profileController.js
│   │   ├── formsController.js
│   │   ├── paymentsController.js
│   │   ├── dataTableController.js
│   │   ├── uploadController.js
│   │   └── contactController.js
│   ├── routes/              # Express route definitions
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── profile.js
│   │   ├── forms.js
│   │   ├── payments.js
│   │   ├── dataTable.js
│   │   ├── upload.js
│   │   └── contact.js
│   ├── utils/               # Utility functions
│   │   ├── validation.js    # Form validation helpers
│   │   └── dataStore.js     # In-memory data storage
│   └── views/               # EJS templates
│       ├── auth/            # Authentication pages
│       ├── dashboard/       # Dashboard pages
│       ├── profile/         # Profile pages
│       ├── forms/           # Forms playground
│       ├── payments/        # Payment pages
│       ├── upload/          # File upload pages
│       ├── contact/         # Contact pages
│       ├── help/            # Help center
│       ├── dataTable/       # Data table pages
│       ├── layout.ejs       # Main layout template
│       └── error.ejs        # Error page template
├── public/                  # Static assets
│   ├── css/                 # Stylesheets
│   ├── js/                  # Client-side JavaScript
│   └── images/              # Images and icons
├── tests/                   # Jest unit tests
│   ├── auth.test.js
│   ├── validation.test.js
│   ├── dataStore.test.js
│   ├── payments.test.js
│   └── upload.test.js
├── uploads/                 # File upload storage
├── server.js                # Main application entry point
├── package.json             # Dependencies and scripts
└── README.md               # This file
```

## 🧪 Testing Features

### Accessibility Testing
- **Screen Reader Compatible**: Full ARIA labels and semantic HTML
- **Keyboard Navigation**: All interactive elements accessible via keyboard
- **High Contrast**: Support for high contrast mode and custom stylesheets
- **Focus Management**: Proper focus indicators and logical tab order
- **Error Announcements**: Screen reader announcements for form errors

### Form Testing
- **Client-side Validation**: JavaScript validation with immediate feedback
- **Server-side Validation**: Comprehensive backend validation
- **Error Handling**: User-friendly error messages with accessibility support
- **Progress Indicators**: Multi-step form progression
- **Auto-save**: Simulated draft saving functionality

### API Testing
- **RESTful Endpoints**: JSON APIs for AJAX interactions
- **Error Responses**: Proper HTTP status codes and error messages
- **Authentication**: API endpoint authentication requirements
- **Rate Limiting**: Simulated rate limiting for testing

### Security Testing
- **Input Sanitization**: XSS prevention and input cleaning
- **File Upload Security**: Malicious file detection and prevention
- **Session Security**: Secure session handling and timeout
- **CSRF Protection**: Cross-site request forgery prevention

## 🎨 UI/UX Features

### Design System
- **GOV.UK Design System**: Follows official government design patterns
- **Responsive Design**: Mobile-first responsive layout
- **Progressive Enhancement**: Works without JavaScript
- **Dark Mode Support**: Toggle between light and dark themes

### User Experience
- **Breadcrumb Navigation**: Clear page hierarchy navigation
- **Loading States**: Visual feedback for async operations
- **Modal Dialogs**: Accessible modal implementations
- **Toast Notifications**: Success and error message system
- **Help System**: Contextual help and documentation

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
# Application settings
NODE_ENV=development
PORT=3000
SESSION_SECRET=your-secret-key-here

# Security settings
ACCOUNT_LOCKOUT_ATTEMPTS=3
SESSION_TIMEOUT_MINUTES=30
CSRF_SECRET=your-csrf-secret-here

# File upload settings
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads

# API settings
API_RATE_LIMIT=100
```

### Customization
- **Styling**: Modify `/public/css/styles.css` for custom styles
- **Validation Rules**: Update `/app/utils/validation.js` for custom validation
- **Test Data**: Modify `/app/utils/dataStore.js` for different test scenarios
- **Routes**: Add new routes in `/app/routes/` and controllers in `/app/controllers/`

## 📚 API Documentation

### Authentication Endpoints
```
POST /login          # User login
POST /register       # User registration
POST /logout         # User logout
GET  /profile        # Get user profile
POST /profile        # Update user profile
```

### Data Endpoints
```
GET  /api/table-data # Get paginated table data
GET  /api/files      # Get user files
POST /api/contact    # Submit contact form
GET  /api/payments   # Get payment history
```

### File Upload Endpoints
```
POST /upload         # Upload file
GET  /upload/files   # List user files
GET  /upload/download/:id  # Download file
DELETE /upload/files/:id   # Delete file
```

## 🛠️ Development

### Adding New Features
1. Create controller in `/app/controllers/`
2. Add routes in `/app/routes/`
3. Create EJS templates in `/app/views/`
4. Add validation rules in `/app/utils/validation.js`
5. Write Jest tests in `/tests/`

### Code Standards
- **ESLint**: Code linting with government standards
- **Prettier**: Consistent code formatting
- **JSDoc**: Documentation for all functions
- **Git Hooks**: Pre-commit hooks for code quality

### Testing Strategy
- **Unit Tests**: Jest tests for all controllers and utilities
- **Integration Tests**: End-to-end testing with Supertest
- **Accessibility Tests**: Automated accessibility validation

## 🚨 Known Issues & Limitations

### Current Limitations
- **In-Memory Storage**: Data is not persistent across restarts
- **File Storage**: Files stored locally (not cloud storage)  
- **Email System**: Email notifications are simulated (console logs)
- **Payment Processing**: All payments are simulated (no real processing)
- **Session Storage**: Sessions are in-memory and lost on server restart

### Planned Improvements
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] Real email integration
- [ ] Cloud file storage
- [ ] Docker containerisation
- [ ] Advanced security headers
- [ ] Multi-factor authentication
- [ ] Real-time notifications

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

### Development Guidelines
- Follow existing code style and patterns
- Add tests for new features
- Update documentation for API changes
- Ensure accessibility compliance
- Test across multiple browsers

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Getting Help
- **Documentation**: Check the `/help` section in the application
- **Issues**: Report bugs on the GitHub issues page
- **Email**: Contact the development team
- **Wiki**: Additional documentation and examples

### Troubleshooting

#### Common Issues
1. **Port already in use**: Change PORT in `.env` or kill existing process
2. **File upload errors**: Check file permissions and disk space
3. **Session issues**: Clear browser cookies and restart application
4. **Test failures**: Ensure all dependencies are installed correctly
5. **Template errors**: If seeing "Sorry, there is a problem with the service", check server logs for missing template variables
6. **Upload form validation**: Ensure document type is selected and file is chosen before submitting
7. **Missing dependencies**: Run `npm install` if you encounter module not found errors

#### Debug Mode
```bash
DEBUG=ukgov:* npm start
```

## 🙏 Acknowledgments

- **GOV.UK Design System**: For design patterns and components
- **UK Government Digital Service**: For accessibility and usability guidelines
- **Testing Community**: For feedback and feature suggestions
- **Open Source Libraries**: For the foundational tools and frameworks

---

**⚠️ Important Notice**: This is a testing environment. Do not enter real personal information, payment details, or sensitive data. All data is for testing purposes only.
