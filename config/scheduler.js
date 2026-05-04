const cron = require('node-cron');
const Site = require('../models/Site');
const Payment = require('../models/Payment');
const Log = require('../models/Log');
const Expense = require('../models/Expense');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { sendWhatsApp } = require('./whatsapp');

// Daily payment reminders — every day 9:00 AM
cron.schedule('0 9 * * *', async () => {
    try {
        const pendingPayments = await Payment.find({ isPaid: false }).populate('site');
        for (const payment of pendingPayments) {
            if (!payment.site || payment.site.archived) continue;
            if (!payment.clientPhone) continue;
            const paymentLink = `${process.env.FRONTEND_URL}/pay/${payment._id}`;
            const message =
                `⏰ *Payment Reminder — Day ${payment.reminderCount}*
Hi ${payment.clientName},

Your payment is still pending:
📍 ${payment.site.name} — ${payment.milestone}
💰 Rs ${payment.amount} pending

👉 Pay here: ${paymentLink}

— SiteSync`;
            await sendWhatsApp(payment.clientPhone, message);
            payment.reminderCount += 1;
            payment.lastReminderSent = new Date();
            await payment.save();
        }
    } catch (err) {
        console.error('Payment reminder error:', err.message);
    }
});

// EOD Owner Report — every day 6:00 PM
cron.schedule('0 18 * * *', async () => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const sites = await Site.find({ archived: { $ne: true } }).populate('owner', 'name phone');

        for (const site of sites) {
            if (!site.owner || !site.owner.phone) continue;

            const todayLogs = await Log.find({ site: site._id, createdAt: { $gte: today } });
            const todayExpenses = await Expense.find({ site: site._id, createdAt: { $gte: today } });
            const todayAttendance = await Attendance.findOne({ site: site._id, date: { $gte: today } })
                .populate('records.worker', 'name');
            const presentCount = todayAttendance
                ? todayAttendance.records.filter(r => r.present).length
                : 0;
            const pendingPayments = await Payment.find({ site: site._id, isPaid: false });

            const totalExpensesToday = todayExpenses.reduce((a, b) => a + b.amount, 0);
            const totalPending = pendingPayments.reduce((a, b) => a + b.amount, 0);

            const message =
                `📊 *SiteSync Daily Report*
📅 ${new Date().toDateString()}

🏗️ *${site.name}* (${site.progress}% complete)
📌 Phase: ${site.phase}

👷 Workers Today: ${todayAttendance ? todayAttendance.workerCount : 'Not logged'}
📝 Logs Today: ${todayLogs.length}
💸 Expenses Today: Rs ${totalExpensesToday}
⚠️ Total Pending Payments: Rs ${totalPending}

— SiteSync`;

            await sendWhatsApp(site.owner.phone, message);
        }
    } catch (err) {
        console.error('EOD owner report error:', err.message);
    }
});

// EOD Client Summary — every day 6:00 PM
cron.schedule('0 18 * * *', async () => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const sites = await Site.find({ archived: { $ne: true } });

        for (const site of sites) {
            if (!site.clientPhone) continue;
            const todayLogs = await Log.find({ site: site._id, createdAt: { $gte: today } });
            if (todayLogs.length === 0) continue;

            const message =
                `👋 *Hi ${site.clientName},*
Here's today's update on *${site.name}*:

📅 ${new Date().toDateString()}
🏗️ Phase: ${site.phase}
📊 Progress: ${site.progress}%
📝 Updates logged today: ${todayLogs.length}

Your contractor is on track!
— SiteSync`;

            await sendWhatsApp(site.clientPhone, message);
        }
    } catch (err) {
        console.error('EOD client summary error:', err.message);
    }
});
