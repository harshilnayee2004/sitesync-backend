const Worker = require('../models/Worker');
const { requireOwnedSite } = require('../utils/siteAccess');

const getWorkers = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const workers = await Worker.find({ site: req.params.id }).sort({ name: 1 });
        res.json(workers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createWorker = async (req, res) => {
    try {
        const { name, role, wagePerDay, phone } = req.body;
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        if (!name?.trim()) return res.status(400).json({ message: 'Worker name is required' });
        const worker = await Worker.create({ site: req.params.id, name: name.trim(), role: role || 'Worker', wagePerDay: Number(wagePerDay) || 0, phone });
        res.status(201).json(worker);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const deleteWorker = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const worker = await Worker.findOneAndDelete({ _id: req.params.workerId, site: req.params.id });
        if (!worker) return res.status(404).json({ message: 'Worker not found' });
        res.json({ message: 'Worker removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getWorkers, createWorker, deleteWorker };
