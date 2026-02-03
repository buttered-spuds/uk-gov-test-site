// UK Government v1 Playground - Main JavaScript
// Minimal frontend JS for accessibility and user experience

(function() {
  'use strict';
  
  // Initialize when DOM is ready
  document.addEventListener('DOMContentLoaded', function() {
    initializeComponents();
  });

  function initializeComponents() {
    initializeThemeToggle();
    initializeSessionTimeout();
    initializeFileUpload();
    initializeDataTable();
    initializeModals();
    initializeFormValidation();
    initializeAccessibility();
  }

  // Theme Toggle
  function initializeThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.body.classList.add('dark-theme');
      themeToggle.textContent = 'Switch to Light Theme';
      themeToggle.setAttribute('aria-label', 'Switch to light theme');
    }

    themeToggle.addEventListener('click', function() {
      document.body.classList.toggle('dark-theme');
      const isDark = document.body.classList.contains('dark-theme');
      
      if (isDark) {
        localStorage.setItem('theme', 'dark');
        themeToggle.textContent = 'Switch to Light Theme';
        themeToggle.setAttribute('aria-label', 'Switch to light theme');
        announceToScreenReader('Dark theme activated');
      } else {
        localStorage.setItem('theme', 'light');
        themeToggle.textContent = 'Switch to Dark Theme';
        themeToggle.setAttribute('aria-label', 'Switch to dark theme');
        announceToScreenReader('Light theme activated');
      }
    });
  }

  // Session Timeout Warning
  function initializeSessionTimeout() {
    let warningTimer;
    let logoutTimer;
    const WARNING_TIME = 25 * 60 * 1000; // 25 minutes
    const LOGOUT_TIME = 30 * 60 * 1000;  // 30 minutes
    
    function resetTimers() {
      clearTimeout(warningTimer);
      clearTimeout(logoutTimer);
      
      warningTimer = setTimeout(showTimeoutWarning, WARNING_TIME);
      logoutTimer = setTimeout(forceLogout, LOGOUT_TIME);
    }

    function showTimeoutWarning() {
      const modal = createTimeoutModal();
      document.body.appendChild(modal);
      modal.style.display = 'block';
      modal.querySelector('button').focus();
      announceToScreenReader('Session timeout warning: Your session will expire in 5 minutes.');
    }

    function createTimeoutModal() {
      const overlay = document.createElement('div');
      overlay.className = 'modal-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-labelledby', 'timeout-title');
      overlay.setAttribute('aria-describedby', 'timeout-message');
      
      overlay.innerHTML = `
        <div class="modal" role="document">
          <h2 id="timeout-title">Session Timeout Warning</h2>
          <p id="timeout-message">Your session will expire in 5 minutes due to inactivity. Click "Continue" to stay signed in.</p>
          <div class="modal-actions">
            <button type="button" class="button" onclick="extendSession()">Continue Session</button>
            <button type="button" class="button button--secondary" onclick="logoutNow()">Sign Out Now</button>
          </div>
        </div>
      `;
      
      return overlay;
    }

    function forceLogout() {
      window.location.href = '/login?timeout=true';
    }

    // Global functions for modal buttons
    window.extendSession = function() {
      const modal = document.querySelector('.modal-overlay');
      if (modal) {
        modal.remove();
      }
      resetTimers();
      announceToScreenReader('Session extended successfully');
    };

    window.logoutNow = function() {
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = '/logout';
      document.body.appendChild(form);
      form.submit();
    };

    // Track user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    let lastActivity = Date.now();

    events.forEach(event => {
      document.addEventListener(event, function() {
        const now = Date.now();
        if (now - lastActivity > 60000) { // Only reset if more than 1 minute since last reset
          lastActivity = now;
          resetTimers();
        }
      }, { passive: true });
    });

    // Start timers if user is logged in
    if (document.body.dataset.user) {
      resetTimers();
    }
  }

  // File Upload with Drag and Drop
  function initializeFileUpload() {
    const uploadArea = document.querySelector('.file-upload-area');
    const fileInput = document.getElementById('document');
    
    if (!uploadArea || !fileInput) return;

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      uploadArea.addEventListener(eventName, preventDefaults, false);
      document.body.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
      uploadArea.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      uploadArea.addEventListener(eventName, unhighlight, false);
    });

    // Handle dropped files
    uploadArea.addEventListener('drop', handleDrop, false);

    function preventDefaults(e) {
      e.preventDefault();
      e.stopPropagation();
    }

    function highlight() {
      uploadArea.classList.add('dragover');
      announceToScreenReader('File drag detected');
    }

    function unhighlight() {
      uploadArea.classList.remove('dragover');
    }

    function handleDrop(e) {
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        fileInput.files = files;
        announceToScreenReader(`File selected: ${files[0].name}`);
      }
    }

    // Announce file selection
    fileInput.addEventListener('change', function() {
      if (this.files.length > 0) {
        announceToScreenReader(`File selected: ${this.files[0].name}`);
      }
    });
  }

  // Data Table Enhancements
  function initializeDataTable() {
    const table = document.querySelector('.table');
    if (!table) return;

    // Make table rows clickable
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(row => {
      const link = row.querySelector('a');
      if (link) {
        row.style.cursor = 'pointer';
        row.setAttribute('tabindex', '0');
        row.setAttribute('role', 'button');
        row.setAttribute('aria-label', `View details for ${row.cells[1].textContent}`);
        
        row.addEventListener('click', function(e) {
          if (e.target.tagName !== 'A') {
            link.click();
          }
        });

        row.addEventListener('keydown', function(e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            link.click();
          }
        });
      }
    });

    // Sort functionality
    const sortButtons = table.querySelectorAll('th button');
    sortButtons.forEach(button => {
      button.addEventListener('click', function() {
        const column = this.dataset.sort;
        const currentUrl = new URL(window.location);
        const currentSort = currentUrl.searchParams.get('sort');
        const currentOrder = currentUrl.searchParams.get('order');
        
        let newOrder = 'asc';
        if (currentSort === column && currentOrder === 'asc') {
          newOrder = 'desc';
        }
        
        currentUrl.searchParams.set('sort', column);
        currentUrl.searchParams.set('order', newOrder);
        currentUrl.searchParams.set('page', '1');
        
        window.location.href = currentUrl.toString();
      });
    });
  }

  // Modal Management
  function initializeModals() {
    // Close modal on escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        const modal = document.querySelector('.modal-overlay');
        if (modal) {
          modal.remove();
        }
      }
    });

    // Close modal when clicking overlay
    document.addEventListener('click', function(e) {
      if (e.target.classList.contains('modal-overlay')) {
        e.target.remove();
      }
    });

    // Focus trapping in modals
    document.addEventListener('keydown', function(e) {
      const modal = document.querySelector('.modal');
      if (!modal || e.key !== 'Tab') return;

      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    });
  }

  // Form Validation Enhancement
  function initializeFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
      const inputs = form.querySelectorAll('input, select, textarea');
      
      inputs.forEach(input => {
        // Real-time validation feedback
        input.addEventListener('blur', function() {
          validateField(this);
        });

        // Clear validation on focus
        input.addEventListener('focus', function() {
          clearFieldValidation(this);
        });
      });

      // Enhanced form submission
      form.addEventListener('submit', function(e) {
        let hasErrors = false;
        
        inputs.forEach(input => {
          if (!validateField(input)) {
            hasErrors = true;
          }
        });

        if (hasErrors) {
          e.preventDefault();
          const firstError = form.querySelector('.form-group--error input, .form-group--error select, .form-group--error textarea');
          if (firstError) {
            firstError.focus();
            announceToScreenReader('Form has errors. Please check the highlighted fields.');
          }
        }
      });
    });
  }

  function validateField(field) {
    const group = field.closest('.form-group');
    if (!group) return true;

    let isValid = true;
    let errorMessage = '';

    // Required field validation
    if (field.hasAttribute('required') && !field.value.trim()) {
      isValid = false;
      errorMessage = 'This field is required';
    }

    // Email validation
    if (field.type === 'email' && field.value && !isValidEmail(field.value)) {
      isValid = false;
      errorMessage = 'Enter a valid email address';
    }

    // Phone validation
    if (field.dataset.validate === 'phone' && field.value && !isValidUKPhone(field.value)) {
      isValid = false;
      errorMessage = 'Enter a valid UK phone number';
    }

    // Update UI
    if (isValid) {
      clearFieldValidation(field);
    } else {
      showFieldError(field, errorMessage);
    }

    return isValid;
  }

  function clearFieldValidation(field) {
    const group = field.closest('.form-group');
    group.classList.remove('form-group--error');
    field.classList.remove('form-input--error');
    field.removeAttribute('aria-describedby');
    
    const existingError = group.querySelector('.error-message');
    if (existingError) {
      existingError.remove();
    }
  }

  function showFieldError(field, message) {
    const group = field.closest('.form-group');
    group.classList.add('form-group--error');
    field.classList.add('form-input--error');
    
    clearFieldValidation(field);
    
    const errorElement = document.createElement('span');
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    errorElement.id = field.id + '-error';
    
    field.setAttribute('aria-describedby', errorElement.id);
    field.setAttribute('aria-invalid', 'true');
    
    const label = group.querySelector('.form-label');
    if (label) {
      label.after(errorElement);
    } else {
      field.after(errorElement);
    }
  }

  // Accessibility Enhancements
  function initializeAccessibility() {
    // Announce page changes for SPA-like behavior
    const pageTitle = document.title;
    if (pageTitle) {
      announceToScreenReader(`Page loaded: ${pageTitle}`);
    }

    // Enhanced focus management
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) {
      skipLink.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.setAttribute('tabindex', '-1');
          target.focus();
        }
      });
    }

    // Keyboard navigation for custom elements
    document.addEventListener('keydown', function(e) {
      // Add any custom keyboard shortcuts here
      if (e.ctrlKey && e.key === '/') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"]');
        if (searchInput) {
          searchInput.focus();
        }
      }
    });
  }

  // Utility Functions
  function announceToScreenReader(message) {
    const liveRegion = document.getElementById('live-region') || createLiveRegion();
    liveRegion.textContent = message;
    
    // Clear after announcement
    setTimeout(() => {
      liveRegion.textContent = '';
    }, 1000);
  }

  function createLiveRegion() {
    const liveRegion = document.createElement('div');
    liveRegion.id = 'live-region';
    liveRegion.className = 'live-region';
    liveRegion.setAttribute('aria-live', 'polite');
    liveRegion.setAttribute('aria-atomic', 'true');
    document.body.appendChild(liveRegion);
    return liveRegion;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidUKPhone(phone) {
    return /^(\+44\s?7\d{3}|\(?07\d{3}\)?)\s?\d{3}\s?\d{3}$/.test(phone);
  }

  // Export for testing
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      isValidEmail,
      isValidUKPhone
    };
  }

})();
