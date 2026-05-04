const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
    site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
    name: { type: String, required: true },
    role: { type: String, default: 'Worker' },
    wagePerDay: { type: Number, default: 0 },
    phone: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Worker', workerSchema);
