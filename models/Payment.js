const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
    milestone: { type: String, required: true },
    amount: { type: Number, required: true },
    dueDate: { type: Date },
    isPaid: { type: Boolean, default: false },
    paidOn: { type: Date },
    clientName: { type: String },
    clientPhone: { type: String },
    reminderCount: { type: Number, default: 0 },
    lastReminderSent: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);