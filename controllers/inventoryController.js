const Inventory = require('../models/Inventory');
const { requireOwnedSite } = require('../utils/siteAccess');

const getInventory = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const items = await Inventory.find({ site: req.params.id }).sort({ material: 1 });
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const addMaterial = async (req, res) => {
    try {
        const { material, unit, quantityBought, pricePerUnit } = req.body;
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const bought = Number(quantityBought);
        const price = Number(pricePerUnit);
        if (!material?.trim()) return res.status(400).json({ message: 'Material is required' });
        if (!Number.isFinite(bought) || bought <= 0) return res.status(400).json({ message: 'Quantity must be greater than 0' });
        const item = await Inventory.create({
            site: req.params.id,
            material: material.trim(),
            unit,
            quantityBought: bought,
            pricePerUnit: Number.isFinite(price) ? Math.max(0, price) : 0,
        });
        res.status(201).json(item);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const updateUsage = async (req, res) => {
    try {
        const { quantityUsed } = req.body;
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const used = Number(quantityUsed);
        if (!Number.isFinite(used) || used <= 0) return res.status(400).json({ message: 'Usage quantity must be greater than 0' });
        const item = await Inventory.findOne({ _id: req.params.mid, site: req.params.id });
        if (!item) return res.status(404).json({ message: 'Material not found' });
        const nextUsed = item.quantityUsed + used;
        if (nextUsed > item.quantityBought) return res.status(400).json({ message: 'Usage cannot exceed bought quantity' });
        item.quantityUsed = nextUsed;
        await item.save();
        res.json(item);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getInventory, addMaterial, updateUsage };
