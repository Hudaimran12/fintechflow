const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// In-memory loans storage
const loans = [];

// POST /api/loans/apply
router.post('/loans/apply', (req, res) => {
  const { applicant, amount, purpose, tenure } = req.body;

  // Validate all fields
  if (!applicant || typeof applicant !== 'string' || applicant.trim() === '') {
    return res.status(400).json({ error: 'Applicant name is required and must be a non-empty string.' });
  }
  if (amount === undefined || amount === null) {
    return res.status(400).json({ error: 'Loan amount is required.' });
  }

  const numAmount = Number(amount);
  if (isNaN(numAmount) || numAmount < 5000 || numAmount > 5000000) {
    return res.status(400).json({ error: 'Loan amount must be between PKR 5,000 and PKR 5,000,000.' });
  }

  const validPurposes = ['Business', 'Education', 'Medical', 'Personal'];
  if (!purpose || !validPurposes.includes(purpose)) {
    return res.status(400).json({ error: `Purpose must be one of: ${validPurposes.join(', ')}.` });
  }

  if (tenure === undefined || tenure === null) {
    return res.status(400).json({ error: 'Tenure is required.' });
  }

  const numTenure = Number(tenure);
  if (isNaN(numTenure) || numTenure < 3 || numTenure > 60 || !Number.isInteger(numTenure)) {
    return res.status(400).json({ error: 'Tenure must be an integer between 3 and 60 months.' });
  }

  const loan = {
    id: uuidv4(),
    applicant: applicant.trim(),
    amount: numAmount,
    purpose,
    tenure: numTenure,
    status: 'pending',
    appliedAt: new Date().toISOString()
  };

  loans.push(loan);

  res.status(201).json({
    message: 'Loan application submitted successfully.',
    loan
  });
});

// GET /api/loans
router.get('/loans', (req, res) => {
  res.status(200).json(loans);
});

// PATCH /api/loans/:id/status
router.patch('/loans/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['approved', 'rejected'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Status must be either 'approved' or 'rejected'.` });
  }

  const loan = loans.find(l => l.id === id);
  if (!loan) {
    return res.status(404).json({ error: `Loan with ID ${id} not found.` });
  }

  loan.status = status;
  loan.updatedAt = new Date().toISOString();

  res.status(200).json({
    message: `Loan status updated to '${status}'.`,
    loan
  });
});

module.exports = router;
