const express = require('express');
const router = express.Router();
const { getLogs, createLog } = require('../controllers/logController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../config/cloudinary');
router.get('/:id/logs', protect, getLogs);
router.post('/:id/logs', protect, upload.single('photo'), createLog);
module.exports = router;