const Payment = require('../models/Payment');
const Site = require('../models/Site');
const User = require('../models/User');
const { sendWhatsApp } = require('../config/whatsapp');
const { normalizePhone } = require('../utils/phone');
const { requireOwnedSite } = require('../utils/siteAccess');
require('dotenv').config();

const getPayments = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const payments = await Payment.find({ site: req.params.id }).sort({ dueDate: 1, createdAt: -1 });
        res.json(payments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getAllPendingPayments = async (req, res) => {
    try {
        const sites = await Site.find({ owner: req.user.id, archived: { $ne: true } });
        const siteIds = sites.map(s => s._id);

        const payments = await Payment.find({
            site: { $in: siteIds },
            isPaid: false,
        }).populate('site', 'name clientName clientPhone');

        res.json(payments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getPublicPayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('site', 'name address clientName owner');

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        const owner = await User.findById(payment.site.owner)
            .select('name upiId phone');

        res.json({ payment, owner });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createPayment = async (req, res) => {
    try {
        const { milestone, dueDate, clientName, clientPhone } = req.body;
        const amount = Number(req.body.amount);
        if (!milestone?.trim()) return res.status(400).json({ message: 'Milestone is required' });
        if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ message: 'Amount must be greater than 0' });

        const site = await requireOwnedSite(req, res);
        if (!site) return;

        const owner = await User.findById(req.user.id)
            .select('name upiId');

        const payment = await Payment.create({
            site: req.params.id,
            milestone: milestone.trim(),
            amount,
            dueDate,
            clientName: clientName || site.clientName,
            clientPhone: normalizePhone(clientPhone || site.clientPhone),
        });

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const paymentLink = `${frontendUrl}/pay/${payment._id}`;

        if (payment.clientPhone) {
            try {
                const message = `🔔 *Payment Due — SiteSync*
Hi ${payment.clientName},

📍 Site: ${site.name}
📌 Milestone: ${milestone}
💰 Amount: Rs ${amount}
📅 Due: ${dueDate ? new Date(dueDate).toDateString() : 'N/A'}

👉 Pay here: ${paymentLink}

— ${owner.name} via SiteSync`;

                const sent = await sendWhatsApp(payment.clientPhone, message);

                payment.reminderCount = 1;
                payment.lastReminderSent = new Date();
                await payment.save();
                return res.status(201).json({
                    payment,
                    whatsapp: { status: sent.status, sid: sent.sid },
                    message: 'Payment saved and WhatsApp reminder queued.',
                });
            } catch (waErr) {
                return res.status(502).json({
                    message: `Payment saved, but WhatsApp was not sent: ${waErr.message}`,
                    payment,
                });
            }
        }

        res.status(201).json({ payment, message: 'Payment saved. No WhatsApp number was available.' });
    } catch (err) {
        console.error(err); // ✅ added debug
        res.status(500).json({ message: err.message });
    }
};

const markPaid = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const payment = await Payment.findOneAndUpdate(
            { _id: req.params.paymentId, site: req.params.id },
            { isPaid: true, paidOn: new Date() },
            { new: true }
        );
        if (!payment) return res.status(404).json({ message: 'Payment not found' });

        res.json(payment);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const sendManualReminder = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const payment = await Payment.findById(req.params.paymentId)
            .populate('site', 'name');
        if (!payment || String(payment.site._id) !== String(req.params.id)) {
            return res.status(404).json({ message: 'Payment not found' });
        }
        if (!payment.clientPhone) return res.status(400).json({ message: 'Client WhatsApp number is missing' });

        const owner = await User.findById(req.user.id)
            .select('name');

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        const paymentLink = `${frontendUrl}/pay/${payment._id}`;

        const message = `⏰ *Payment Reminder — SiteSync*
Hi ${payment.clientName},

📍 ${payment.site.name}
💰 Rs ${payment.amount} pending

👉 Pay here: ${paymentLink}

— ${owner.name} via SiteSync`;

        const sent = await sendWhatsApp(normalizePhone(payment.clientPhone), message);

        payment.reminderCount += 1;
        payment.lastReminderSent = new Date();
        await payment.save();

        res.json({
            message: 'WhatsApp reminder queued.',
            payment,
            whatsapp: { status: sent.status, sid: sent.sid },
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    getPayments,
    getAllPendingPayments,
    getPublicPayment,
    createPayment,
    markPaid,
    sendManualReminder
};
