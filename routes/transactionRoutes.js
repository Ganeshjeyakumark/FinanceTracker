const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const { auth, admin } = require('../middleware/auth');

// @route   GET /api/transactions
// @desc    Get all transactions for logged in user
router.get('/', auth, async (req, res) => {
    try {
        const { search, month, startDate, endDate } = req.query;
        let query = { userId: req.user._id };

        // Search by description
        if (search) {
            query.description = { $regex: search, $options: 'i' };
        }

        // Filter by date range
        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        } else if (month) {
            const start = new Date(month + '-01');
            const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
            end.setHours(23, 59, 59, 999);
            query.date = { $gte: start, $lte: end };
        }

        const transactions = await Transaction.find(query).sort({ date: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/transactions/admin/all
// @desc    Admin: Get all transactions from all users
router.get('/admin/all', auth, admin, async (req, res) => {
    try {
        const transactions = await Transaction.find().populate('userId', 'name email').sort({ date: -1 });
        res.json(transactions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   POST /api/transactions
// @desc    Add a transaction
router.post('/', auth, async (req, res) => {
    const transaction = new Transaction({
        description: req.body.description,
        amount: req.body.amount,
        type: req.body.type,
        date: req.body.date || Date.now(),
        userId: req.user._id
    });

    try {
        const newTransaction = await transaction.save();
        res.status(201).json(newTransaction);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// @route   DELETE /api/transactions/:id
// @desc    Delete a transaction
router.delete('/:id', auth, async (req, res) => {
    try {
        const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
        if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

        await Transaction.findByIdAndDelete(req.params.id);
        res.json({ message: 'Transaction deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
