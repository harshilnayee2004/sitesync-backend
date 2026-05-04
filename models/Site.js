const mongoose = require('mongoose');

const siteSchema = new mongoose.Schema({
    name: { type: String, required: true },
    address: { type: String },
    clientName: { type: String },
    clientPhone: { type: String },
    progress: { type: Number, default: 0 },
    phase: { type: String, enum: ['Foundation', 'Structure', 'Finishing', 'Complete'], default: 'Foundation' },
    budget: { type: Number, default: 0 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    supervisors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    archived: { type: Boolean, default: false },
    archivedAt: { type: Date },
    archiveOtpHash: { type: String },
    archiveOtpExpiresAt: { type: Date },
    archiveOtpRequestedAt: { type: Date },
    deletionOtp: { type: String },
    deletionOtpExpiry: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Site', siteSchema);
