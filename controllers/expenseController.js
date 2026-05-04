const Expense = require('../models/Expense');
const { requireOwnedSite } = require('../utils/siteAccess');

const getExpenses = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const expenses = await Expense.find({ site: req.params.id }).sort({ date: -1, createdAt: -1 });
        res.json(expenses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createExpense = async (req, res) => {
    try {
        const { material, supplier, date } = req.body;
        const amount = Number(req.body.amount);
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        if (!material?.trim()) return res.status(400).json({ message: 'Material is required' });
        if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: 'Amount must be greater than 0' });
        const expense = await Expense.create({ site: req.params.id, material: material.trim(), supplier, amount, date });
        res.status(201).json(expense);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getExpenses, createExpense };
