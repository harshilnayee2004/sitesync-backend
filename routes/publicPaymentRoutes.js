const express = require('express');
const router = express.Router();
const { getAllPendingPayments, getPublicPayment } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.get('/pending/all', protect, getAllPendingPayments);
router.get('/public/:id', getPublicPayment);

module.exports = router;
