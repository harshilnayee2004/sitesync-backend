const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
    date: { type: Date, required: true },
    supervisorNote: { type: String },
    records: [
        {
            worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
            present: { type: Boolean, default: true },
        }
    ],
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);