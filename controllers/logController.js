const Log = require('../models/Log');
const Site = require('../models/Site');
const User = require('../models/User');
const { sendWhatsApp } = require('../config/whatsapp');
const { requireOwnedSite } = require('../utils/siteAccess');

const getLogs = async (req, res) => {
    try {
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        const logs = await Log.find({ site: req.params.id }).sort({ createdAt: -1 });
        res.json(logs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createLog = async (req, res) => {
    try {
        const { note, progress } = req.body;
        const site = await requireOwnedSite(req, res);
        if (!site) return;
        if (!note?.trim()) return res.status(400).json({ message: 'Update note is required' });
        const progressDelta = progress ? Number(progress) : 0;
        if (progress && !Number.isFinite(progressDelta)) {
            return res.status(400).json({ message: 'Progress must be a valid number' });
        }
        const photoUrl = req.file ? req.file.path : null;
        const log = await Log.create({ site: req.params.id, note: note.trim(), photoUrl, progress });

        if (progress) {
            const oldProgress = site.progress || 0;
            const newProgress = Math.min(100, Math.max(0, oldProgress + progressDelta));
            await Site.findByIdAndUpdate(req.params.id, { progress: newProgress });

            if (oldProgress < 100 && newProgress === 100) {
                try {
                    const owner = await User.findById(site.owner);
                    if (owner && site.clientPhone) {
                        const ownerMessage = `🎉 Congratulations! \nYour site ${site.name} is now 100% COMPLETE!\n\nGreat work on completing the project.\n— SiteSync`;
                        const clientMessage = `🎉 Great News, ${site.clientName}!\nYour site ${site.name} is now COMPLETE!\n\nYour contractor has finished the project.\nThank you for trusting us.\n— ${owner.name} via SiteSync`;

                        if (owner.phone) {
                            await sendWhatsApp(owner.phone, ownerMessage);
                        }
                        await sendWhatsApp(site.clientPhone, clientMessage);
                    }
                } catch (completionErr) {
                    console.error('WhatsApp 100% completion send failed:', completionErr.message);
                }
            }
        }

        // Send WhatsApp — failure must NOT crash the log save
        try {
            if (site && site.clientPhone) {
                const message =
                    `📸 *Site Update — SiteSync*
Hi ${site.clientName}, here's today's update from your site:

📍 Site: ${site.name}
📅 Date: ${new Date().toDateString()}
📝 Update: ${note}
${photoUrl ? `🖼️ Photo: ${photoUrl}` : ''}

— Your Contractor via SiteSync`;
                await sendWhatsApp(site.clientPhone, message);
            }
        } catch (waErr) {
            console.error('WhatsApp send failed (non-fatal):', waErr.message);
        }

        res.status(201).json(log);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getLogs, createLog };
