const Attendance = require('../models/Attendance');
const { requireOwnedSite } = require('../utils/siteAccess');

const getAttendance = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const records = await Attendance.find({ site: req.params.id })
            .populate('records.worker', 'name role wagePerDay')
            .sort({ date: -1 });
        res.json(records);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const addAttendance = async (req, res) => {
    try {
        const { date, supervisorNote, records } = req.body;
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        if (!Array.isArray(records) || records.length === 0) {
            return res.status(400).json({ message: 'At least one attendance record is required' });
        }
        // records = [{ worker: workerId, present: true/false }, ...]
        const record = await Attendance.create({
            site: req.params.id,
            date: date || Date.now(),
            supervisorNote,
            records,
        });
        const populated = await Attendance.findById(record._id).populate('records.worker', 'name role wagePerDay');
        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getAttendance, addAttendance };
