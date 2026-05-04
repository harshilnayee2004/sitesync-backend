const express = require('express');
const router = express.Router();
const { getWorkers, createWorker, deleteWorker } = require('../controllers/workerController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:id/workers', protect, getWorkers);
router.post('/:id/workers', protect, createWorker);
router.delete('/:id/workers/:workerId', protect, deleteWorker);

module.exports = router;
