const express = require('express');
const router = express.Router();
const db = require('../../config/db');
const { addLog } = require('../../databases/logs.js');
const Transaction = require('../models/transactionModel.js');
const { verifyToken } = require('../middleware/auth.js');

// POST /transactions/pay
router.post('/pay', async (req, res) => {
  try {
    let { sessionId, userId, amount, paymentMethod, status } = req.body;
    let trasactionData = {};

    const count = await Transaction.getCount();

    const transactionId = 'TXN-' + String(count + 1).padStart(7, '0');
    status === undefined ? (status = 'PENDING') : status;

    trasactionData = {
      transactionId,
      sessionId,
      userId,
      amount,
      paymentMethod,
      status,
    };

    await Transaction.createTransaction(trasactionData);

    addLog(`PAYMENT: ${transactionId} | ${amount} | ${status}`);

    res.status(200).json({
      message: 'Payment successful',
      transactionId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error' });
  }
});

// GET /transactions/history (Admin / All)
router.get('/history', async (req, res) => {
  try {
    const transactions = await Transaction.getAllTransactions();
    addLog('FETCH_TRANSACTIONS: Fetched all transactions');
    res.status(200).json({
      transactions,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error' });
  }
});

// GET /transactions/my-history
router.get('/my-history', verifyToken, async (req, res) => {
  try {
    const userId = req.userId;
    const transactions = await Transaction.getTransactionsByUserId(userId);
    res.status(200).json({
      transactions,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error' });
  }
});

// GET /transactions/total
router.get('/total', async (req, res) => {
  try {
    const total = await Transaction.getTotal();
    addLog('FETCH_TOTAL: Fetched total transactions');
    res.status(200).json({
      total,
    });
  } catch (err) {
    res.status(500).json({ message: 'Error' });
  }
});

// PUT /transactions/:id
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let { sessionId, userId, amount, paymentMethod, status } = req.body;

    const transaction = await Transaction.getTransactionById(id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    sessionId === '' ? (sessionId = transaction.sessionId) : sessionId;
    userId === '' ? (userId = transaction.userId) : userId;
    amount === '' ? (amount = transaction.amount) : amount;
    paymentMethod === '' ? (paymentMethod = transaction.paymentMethod) : paymentMethod;
    status === '' ? (status = transaction.status) : status;

    const updateData = {
      sessionId,
      userId,
      amount,
      paymentMethod,
      status,
    };

    const result = await Transaction.updateTransaction(id, updateData);

    if (!result) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    addLog(`UPDATE: ${id} | ${status}`);

    res.status(200).json({
      message: 'Transaction updated successfully',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error' });
  }
});

// DELETE /transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Transaction.deleteTransaction(id);

    if (!result) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    addLog(`DELETE: ${id}`);

    res.status(200).json({
      message: 'Transaction deleted successfully',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error' });
  }
});

module.exports = router;