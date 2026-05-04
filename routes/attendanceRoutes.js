const express = require('express');
const router = express.Router();
const { getAttendance, addAttendance } = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
router.get('/:id/attendance', protect, getAttendance);
router.post('/:id/attendance', protect, addAttendance);
module.exports = router;