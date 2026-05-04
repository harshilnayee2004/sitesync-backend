const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
    site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true },
    material: { type: String, required: true },
    unit: { type: String, default: 'units' },
    quantityBought: { type: Number, default: 0 },
    quantityUsed: { type: Number, default: 0 },
    pricePerUnit: { type: Number, default: 0 },
}, { timestamps: true });

inventorySchema.virtual('quantityRemaining').get(function () {
    return this.quantityBought - this.quantityUsed;
});

inventorySchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Inventory', inventorySchema);