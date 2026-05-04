const express = require('express');
const router = express.Router();
const { getExpenses, createExpense } = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');
router.get('/:id/expenses', protect, getExpenses);
router.post('/:id/expenses', protect, createExpense);
module.exports = router;