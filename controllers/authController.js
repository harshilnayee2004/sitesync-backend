const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { normalizePhone } = require('../utils/phone');

const register = async (req, res) => {
    try {
        const { name, password } = req.body;
        const phone = normalizePhone(req.body.phone);
        const rawPhone = String(req.body.phone || '').trim();
        if (!name?.trim()) return res.status(400).json({ message: 'Name is required' });
        if (!phone) return res.status(400).json({ message: 'Valid phone number is required' });
        if (!password || password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

        const exists = await User.findOne({ phone: { $in: [phone, rawPhone] } });
        if (exists) return res.status(400).json({ message: 'Phone already registered' });
        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({ name: name.trim(), phone, password: hashed });
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.status(201).json({ token, user: { id: user._id, name: user.name, phone: user.phone } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { password } = req.body;
        const phone = normalizePhone(req.body.phone);
        const rawPhone = String(req.body.phone || '').trim();
        const user = await User.findOne({ phone: { $in: [phone, rawPhone] } });
        if (!user) return res.status(400).json({ message: 'Invalid phone or password' });
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: 'Invalid phone or password' });
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
        res.json({ token, user: { id: user._id, name: user.name, phone: user.phone } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { register, login };
