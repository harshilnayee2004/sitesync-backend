const express = require('express');
const router = express.Router();
const { getInventory, addMaterial, updateUsage } = require('../controllers/inventoryController');
const { protect } = require('../middleware/authMiddleware');
router.get('/:id/inventory', protect, getInventory);
router.post('/:id/inventory', protect, addMaterial);
router.patch('/:id/inventory/:mid', protect, updateUsage);
module.exports = router;