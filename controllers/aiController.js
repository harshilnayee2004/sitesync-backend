const { GoogleGenerativeAI } = require('@google/generative-ai');
const Site = require('../models/Site');
const Log = require('../models/Log');
const Payment = require('../models/Payment');
const Expense = require('../models/Expense');

const askAI = async (req, res) => {
    try {
        const { question } = req.body;
        const sites = await Site.find({ owner: req.user.id, archived: { $ne: true } });
        const siteIds = sites.map(s => s._id);
        const logs = await Log.find({ site: { $in: siteIds } }).sort({ createdAt: -1 }).limit(20);
        const payments = await Payment.find({ site: { $in: siteIds } });
        const expenses = await Expense.find({ site: { $in: siteIds } });

        const context = `
You are SiteSync AI, an assistant for construction site management in India.
Here is the contractor's data:

SITES: ${JSON.stringify(sites)}
RECENT LOGS: ${JSON.stringify(logs)}
PAYMENTS: ${JSON.stringify(payments)}
EXPENSES: ${JSON.stringify(expenses)}

Answer the following question based only on this data. Be concise and use Indian rupees (Rs) for amounts.
Question: ${question}
    `;

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(context);
        const answer = result.response.text();
        res.json({ answer });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { askAI };
