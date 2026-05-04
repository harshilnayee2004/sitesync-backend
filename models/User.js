const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    upiId: { type: String, default: '7359273379@axl' },
    role: { type: String, enum: ['owner', 'supervisor'], default: 'owner' },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
