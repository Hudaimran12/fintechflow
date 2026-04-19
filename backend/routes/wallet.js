const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');

// In-memory storage
const wallet = {
  balance: 50000,
  currency: 'PKR',
  owner: 'FintechFlow User'
};

const transactions = [];

// Utility: create a transaction record
function createTransaction(type, amount, description) {
  const tx = {
    id: uuidv4(),
    type,       // 'credit' or 'debit'
    amount,
    timestamp: new Date().toISOString(),
    description
  };
  transactions.unshift(tx); // newest first
  return tx;
}

// GET /api/wallet
router.get('/wallet', (req, res) => {
  res.status(200).json(wallet);
});

// POST /api/wallet/deposit
router.post('/wallet/deposit', (req, res) => {
  const { amount } = req.body;

  if (amount === undefined || amount === null) {
    return res.status(400).json({ error: 'Amount is required.' });
  }

  const numAmount = Number(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: 'Amount must be a positive number greater than 0.' });
  }

  wallet.balance += numAmount;
  const tx = createTransaction('credit', numAmount, `Deposit of PKR ${numAmount.toLocaleString()}`);

  res.status(200).json({
    message: 'Deposit successful.',
    balance: wallet.balance,
    transaction: tx
  });
});

// POST /api/wallet/withdraw
router.post('/wallet/withdraw', (req, res) => {
  const { amount } = req.body;

  if (amount === undefined || amount === null) {
    return res.status(400).json({ error: 'Amount is required.' });
  }

  const numAmount = Number(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: 'Amount must be a positive number greater than 0.' });
  }

  if (numAmount > wallet.balance) {
    return res.status(400).json({ error: 'Insufficient balance. Cannot withdraw more than available funds.' });
  }

  wallet.balance -= numAmount;
  const tx = createTransaction('debit', numAmount, `Withdrawal of PKR ${numAmount.toLocaleString()}`);

  res.status(200).json({
    message: 'Withdrawal successful.',
    balance: wallet.balance,
    transaction: tx
  });
});

// GET /api/transactions
router.get('/transactions', (req, res) => {
  const { type } = req.query;

  let result = [...transactions];

  if (type === 'credit') {
    result = result.filter(tx => tx.type === 'credit');
  } else if (type === 'debit') {
    result = result.filter(tx => tx.type === 'debit');
  }

  res.status(200).json(result);
});

// EMI Calculator - GET /api/emi-calculator
router.get('/emi-calculator', (req, res) => {
  const { principal, annualRate, months } = req.query;

  if (!principal || !annualRate || !months) {
    return res.status(400).json({ error: 'Missing required query params: principal, annualRate, months.' });
  }

  const P = Number(principal);
  const annualRateNum = Number(annualRate);
  const n = Number(months);

  if (isNaN(P) || P <= 0) {
    return res.status(400).json({ error: 'Principal must be a positive number.' });
  }
  if (isNaN(annualRateNum) || annualRateNum <= 0) {
    return res.status(400).json({ error: 'Annual rate must be a positive number.' });
  }
  if (isNaN(n) || n <= 0 || !Number.isInteger(n)) {
    return res.status(400).json({ error: 'Months must be a positive integer.' });
  }

  const r = annualRateNum / 100 / 12;
  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayable = emi * n;
  const totalInterest = totalPayable - P;

  res.status(200).json({
    emi: parseFloat(emi.toFixed(2)),
    totalPayable: parseFloat(totalPayable.toFixed(2)),
    totalInterest: parseFloat(totalInterest.toFixed(2))
  });
});

module.exports = router;
