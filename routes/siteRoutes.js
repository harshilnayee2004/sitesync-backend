const express = require('express');
const router = express.Router();
const {
    getSites, createSite, getSite,
    updateProgress, requestDeleteOtp, deleteSite
} = require('../controllers/siteController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getSites);
router.post('/', protect, createSite);
router.get('/:id', protect, getSite);
router.patch('/:id/progress', protect, updateProgress);
router.patch('/:id/phase', protect, async (req, res) => {
    const Site = require('../models/Site');
    const site = await Site.findByIdAndUpdate(
        req.params.id,
        { phase: req.body.phase },
        { new: true }
    );
    res.json(site);
});
router.post('/:id/request-delete-otp', protect, requestDeleteOtp);
router.delete('/:id', protect, deleteSite);

module.exports = router;