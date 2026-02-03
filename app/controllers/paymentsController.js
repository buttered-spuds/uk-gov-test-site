// Controllers for payment processing functionality
const { validatePaymentForm } = require('../utils/validation');

/**
 * Display payment form
 */
exports.getPaymentForm = (req, res) => {
  // Check for success parameter
  const success = req.query.success === 'true';
  const referenceNumber = req.query.ref || `PAY${Date.now()}`;
  
  res.render('payments/index', {
    title: 'Make a Payment',
    user: req.session.user,
    errors: {},
    formData: {},
    success: success,
    successMessage: success ? 'Payment processed successfully' : null,
    referenceNumber: success ? referenceNumber : null
  });
};

/**
 * Process payment form submission
 */
exports.processPayment = (req, res) => {
  // Accept both camelCase (controller expectation) and snake_case (view fields)
  const body = req.body || {};

  // Input normalization (prefer camelCase, fall back to snake_case)
  const cardNumber = (body.cardNumber || body.card_number || '').toString();
  const expiryMonth = (body.expiryMonth || body.expiry_month || '').toString();
  const expiryYear = (body.expiryYear || body.expiry_year || '').toString();
  const cvv = (body.cvv || body.cvv || '').toString();
  const cardholderName = (body.cardholderName || body.cardholder_name || body.cardName || '').toString();
  const amount = (body.amount || '60.00').toString();
  const paymentType = (body.paymentType || 'online').toString();
  const reference = (body.reference || body.ticket_reference || '').toString();

  // Normalized data for validation utilities
  const normalizedData = {
    cardNumber,
    expiryMonth,
    expiryYear,
    cvv,
    cardholderName,
    amount,
    paymentType,
    reference
  };

  // Check for test card numbers that should bypass validation
  const testCardNumbers = [
    '4111111111111112', // declined
    '4111111111111113', // insufficient funds
    '4111111111111114', // processing error
    '4111111111111115', // expired
    '4111111111111116', // fraud
    '4111111111111117'  // 3DS required
  ];

  const isTestCard = testCardNumbers.includes(cardNumber);

  // For test cards, do minimal validation (skip card number validation)
  let errors = {};
  if (isTestCard) {
    // Only validate required fields for test cards
    if (!amount || !cardNumber || !expiryMonth || !expiryYear || !cvv || !normalizedData.cardholderName) {
      if (!amount) errors.amount = 'Enter an amount';
      if (!cardNumber) errors.cardNumber = 'Enter a card number';
      if (!expiryMonth) errors.expiryMonth = 'Enter the expiry month';
      if (!expiryYear) errors.expiryYear = 'Enter the expiry year';
      if (!cvv) errors.cvv = 'Enter the CVV';
      if (!normalizedData.cardholderName) errors.cardholderName = 'Enter the name on card';
    }
  } else {
    // Full validation for non-test cards
    errors = validatePaymentForm(normalizedData);
  }
  // Map validation errors to the view's snake_case keys and combine expiry errors
  if (Object.keys(errors).length > 0) {
    const viewErrors = {};
    if (errors.cardNumber) viewErrors.card_number = errors.cardNumber;
    if (errors.cardholderName) viewErrors.cardholder_name = errors.cardholderName;
    if (errors.cvv) viewErrors.cvv = errors.cvv;
    if (errors.amount) viewErrors.amount = errors.amount;
    if (errors.paymentType) viewErrors.payment_type = errors.paymentType;
    if (errors.reference) viewErrors.ticket_reference = errors.reference;
    if (errors.expiryMonth || errors.expiryYear) {
      viewErrors.expiry = errors.expiryMonth || errors.expiryYear || 'Enter a valid expiry date';
    }

    // Preserve formData with snake_case keys the view expects
    const formData = {
      ticket_reference: reference,
      cardholder_name: cardholderName,
      card_number: cardNumber,
      expiry_month: expiryMonth,
      expiry_year: expiryYear,
      cvv,
      amount
    };

    return res.render('payments/index', {
      title: 'Make a Payment',
      user: req.session.user,
      errors: viewErrors,
      formData,
      success: false,
      successMessage: null
    });
  }

  // Simulate payment processing
  const paymentResult = simulatePaymentProcessing({
    cardNumber,
    amount: parseFloat(amount),
    paymentType,
    reference
  });
  
  if (paymentResult.success) {
    // Store payment record (in real app, this would go to database)
    const paymentRecord = {
      id: Date.now().toString(),
      amount: parseFloat(amount),
      type: normalizedData.paymentType,
      reference,
      cardLast4: cardNumber.slice(-4),
      status: 'Completed',
      date: new Date().toISOString(),
      userId: req.session.user?.id
    };

    // Add to session for demo purposes
    if (!req.session.payments) {
      req.session.payments = [];
    }
    req.session.payments.push(paymentRecord);    // Redirect with success parameter and reference
    const referenceNumber = `PAY${Date.now()}`;
    return res.redirect(`/payments?success=true&ref=${referenceNumber}`);
  } else {    // Payment failed - render page with specific error message
    // Preserve formData in snake_case for the view
    const formData = {
      ticket_reference: reference,
      cardholder_name: cardholderName,
      card_number: cardNumber,
      expiry_month: expiryMonth,
      expiry_year: expiryYear,
      cvv,
      amount
    };

    res.render('payments/index', {
      title: 'Make a Payment',
      user: req.session.user,
      errors: { general: paymentResult.error },
      formData,
      success: false,
      successMessage: null,
      referenceNumber: null
    });
  }
};

/**
 * Display payment history
 */
exports.getPaymentHistory = (req, res) => {
  const dataStore = require('../utils/dataStore');
  const userPayments = dataStore.getUserPayments(req.session.user?.id);
  
  res.render('payments/history', {
    title: 'Payment History',
    user: req.session.user,
    payments: userPayments
  });
};

/**
 * Simulate payment processing (for demo purposes)
 */
function simulatePaymentProcessing({ cardNumber, amount, paymentType, reference }) {
  // Simulate various payment scenarios for testing
  const lastFourDigits = cardNumber.slice(-4);
  
  // Simulate failure scenarios for testing based on card numbers
  if (lastFourDigits === '1112') {
    return { success: false, error: 'Payment declined - card has been declined by the issuer' };
  }
  if (lastFourDigits === '1113') {
    return { success: false, error: 'Payment failed - insufficient funds available' };
  }
  if (lastFourDigits === '1114') {
    return { success: false, error: 'Payment failed due to processing error - please try again' };
  }
  if (lastFourDigits === '1115') {
    return { success: false, error: 'Payment declined - card has expired' };
  }
  if (lastFourDigits === '1116') {
    return { success: false, error: 'Payment blocked due to suspected fraud activity' };
  }
  if (lastFourDigits === '1117') {
    return { success: false, error: 'Payment requires 3D Secure authentication - please verify your identity' };
  }
  
  // Simulate processing delay for high value payments
  if (amount > 1000) {
    return { success: false, error: 'High value payments require additional verification' };
  }
  
  return { success: true };
}
