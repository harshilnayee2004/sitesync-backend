const Site = require('../models/Site');

const getOwnedSite = async (siteId, userId) => {
    return Site.findOne({ _id: siteId, owner: userId, archived: { $ne: true } });
};

const requireOwnedSite = async (req, res) => {
    const site = await getOwnedSite(req.params.id, req.user.id);
    if (!site) {
        res.status(404).json({ message: 'Site not found' });
        return null;
    }
    return site;
};

module.exports = { getOwnedSite, requireOwnedSite };
