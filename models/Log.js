const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
    site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
    note: { type: String, required: true },
    photoUrl: { type: String },
    progress: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Log', logSchema);