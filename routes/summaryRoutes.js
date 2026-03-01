const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');

// @route   GET /api/summary/daily
// @desc    Get today's summary for logged in user
router.get('/daily', auth, async (req, res) => {
    try {
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const transactions = await Transaction.find({
            userId: req.user._id,
            date: { $gte: startOfDay, $lte: endOfDay }
        });

        let income = 0;
        let expense = 0;

        transactions.forEach(t => {
            if (t.type === 'income') income += t.amount;
            else expense += t.amount;
        });

        res.json({
            income,
            expense,
            balance: income - expense
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// @route   GET /api/summary/monthly
// @desc    Get monthly summary for logged in user
router.get('/monthly', auth, async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        endOfMonth.setHours(23, 59, 59, 999);

        const transactions = await Transaction.find({
            userId: req.user._id,
            date: { $gte: startOfMonth, $lte: endOfMonth }
        });

        let income = 0;
        let expense = 0;

        transactions.forEach(t => {
            if (t.type === 'income') income += t.amount;
            else expense += t.amount;
        });

        res.json({
            income,
            expense,
            balance: income - expense
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
