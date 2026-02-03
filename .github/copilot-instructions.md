<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilot-instructions.md-file -->

# UK Government v1 Playground Project Instructions

This is a Node.js Express application that simulates a UK government portal for testing purposes.

## Key Requirements:
- Maintain full accessibility compliance (ARIA labels, screen reader support, keyboard navigation)
- Use EJS templating with express-ejs-layouts for consistent page structure
- Keep frontend JavaScript minimal
- Follow UK Government design patterns where possible
- Ensure all forms have proper validation and error handling
- Use semantic HTML and proper form structures
- Implement proper session management and security practices
- Write comprehensive Jest tests for backend logic

## Architecture:
- `/app/routes/` - Express route handlers with proper middleware configuration
- `/app/controllers/` - Business logic controllers
- `/app/utils/` - Utility functions and helpers (auth, validation, dataStore)
- `/app/views/` - EJS templates (DO NOT use `<% layout('layout') -%>` syntax)
- `/public/` - Static assets (CSS, JS, images)
- `/tests/` - Jest unit tests
- `/uploads/` - File upload storage directory

## Critical Template Patterns:

### EJS Layout System:
- Use express-ejs-layouts middleware, NOT manual layout() calls
- Templates should contain only content, layout wrapper is automatic
- Remove any `<% layout('layout') -%>` syntax from templates

### Controller Response Patterns:
```javascript
// Always include these variables in renders:
res.render('template', {
  title: 'Page Title',
  user: req.session.user,
  errors: errors || {},
  success: success || false,
  successMessage: successMessage || null
});
```

### Error Handling Patterns:
```javascript
// Always include statusCode and message for error templates
res.status(500).render('error', {
  title: 'Error',
  error: err,
  statusCode: 500,
  message: err.message || 'An error occurred'
});
```

## Testing Focus:
- Accessibility testing scenarios using getByRole locators
- Form validation and error handling with proper ARIA attributes
- Session management and authentication flows
- File upload functionality with security validation
- API endpoints for automation testing
- Payment simulation with test card scenarios

## Common Pitfalls to Avoid:

### Template Issues:
- Never use `<% layout('layout') -%>` with express-ejs-layouts
- Always pass required template variables (errors, success, user, etc.)
- Ensure error templates receive statusCode and message variables

### Controller Issues:
- Always handle both req.body and req.file validation
- Include success query parameter handling in GET routes
- Maintain consistent error response structure across controllers

### Authentication:
- Use requireAuth middleware on protected routes
- Always check req.session.user exists before accessing properties
- Handle session expiration gracefully

### Data Validation:
- Field name mismatches between forms and controllers cause validation failures
- Always verify form field names match controller expectations
- Use consistent error message formats for accessibility

## Test Card Numbers:
For payment testing, use these predefined test cards:
- `4111111111111111` - Success
- `4111111111111112` - Declined
- `4111111111111113` - Insufficient funds
- `4111111111111114` - Expired card
- `4111111111111115` - Invalid CVV
- `4111111111111116` - Processing error
- `4111111111111117` - Fraud detected

## Test User Accounts:
- Admin: `admin@example.com` / `Admin123!`
- User: `user@example.com` / `Password123!`
- Locked: `locked@example.com` / `Locked123!`

## Development Commands:
- `npm start` - Start the application
- `npm test` - Run Jest tests
- `npm run dev` - Development mode (if available)

## Dependencies to Remember:
- express-ejs-layouts (critical for template rendering)
- multer (for file uploads)
- bcrypt or equivalent for password hashing
- express-session for session management

## Accessibility Testing Ready:
This application is designed for Playwright automation with:
- Proper semantic HTML roles for getByRole locators
- ARIA attributes for error states and form validation
- Screen reader compatible error announcements
- Keyboard navigation support
- Axe-core accessibility testing compatibility
