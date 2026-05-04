const Site = require('../models/Site');
const User = require('../models/User');
require('dotenv').config();

const getSites = async (req, res) => {
    try {
        const sites = await Site.find({ owner: req.user.id, archived: false });
        res.json(sites);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createSite = async (req, res) => {
    try {
        const { name, address, clientName, clientPhone, budget, phase } = req.body;
        const site = await Site.create({
            name, address, clientName, clientPhone,
            budget: Number(budget) || 0,
            phase: phase || 'Foundation',
            owner: req.user.id
        });
        res.status(201).json(site);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getSite = async (req, res) => {
    try {
        const site = await Site.findById(req.params.id);
        res.json(site);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const updateProgress = async (req, res) => {
    try {
        const site = await Site.findByIdAndUpdate(
            req.params.id,
            { progress: req.body.progress },
            { new: true }
        );
        res.json(site);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Step 1 — Generate OTP and return it on screen
const requestDeleteOtp = async (req, res) => {
    try {
        const site = await Site.findOne({ _id: req.params.id, owner: req.user.id });
        if (!site) return res.status(404).json({ message: 'Site not found' });

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

        site.deletionOtp = otp;
        site.deletionOtpExpiry = expiry;
        await site.save();

        // Return OTP directly on screen
        res.json({
            message: 'OTP generated successfully',
            otp,
            expiresIn: '5 minutes'
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Step 2 — Verify OTP and archive site
const deleteSite = async (req, res) => {
    try {
        const { otp } = req.body;
        if (!otp) return res.status(400).json({ message: 'OTP is required' });

        const site = await Site.findOne({ _id: req.params.id, owner: req.user.id });
        if (!site) return res.status(404).json({ message: 'Site not found' });

        if (!site.deletionOtp) {
            return res.status(400).json({ message: 'No OTP generated. Please generate OTP first.' });
        }

        if (new Date() > site.deletionOtpExpiry) {
            site.deletionOtp = null;
            site.deletionOtpExpiry = null;
            await site.save();
            return res.status(400).json({ message: 'OTP expired. Please generate a new one.' });
        }

        if (site.deletionOtp !== otp.toString().trim()) {
            return res.status(400).json({ message: 'Wrong OTP. Please try again.' });
        }

        // Archive the site
        site.archived = true;
        site.deletionOtp = null;
        site.deletionOtpExpiry = null;
        await site.save();

        res.json({ message: `Site "${site.name}" archived successfully.` });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    getSites, createSite, getSite,
    updateProgress, requestDeleteOtp, deleteSite
};