const twilio = require('twilio');
require('dotenv').config();

const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
);

const sendWhatsApp = async (to, message) => {
    try {
        const recipient = String(to || '').trim();
        const whatsappTo = recipient.startsWith('whatsapp:')
            ? recipient
            : `whatsapp:${recipient}`;

        const sent = await client.messages.create({
            from: process.env.TWILIO_WHATSAPP_FROM,
            to: whatsappTo,
            body: message,
        });
        console.log(`WhatsApp queued to ${recipient}: ${sent.sid}`);
        return sent;
    } catch (err) {
        console.error('WhatsApp error:', err.message);
        throw err;
    }
};

const sendSms = async (to, message) => {
    try {
        const recipient = String(to || '').trim();
        const from = process.env.TWILIO_SMS_FROM
            || process.env.TWILIO_PHONE_NUMBER
            || process.env.TWILIO_WHATSAPP_FROM?.replace('whatsapp:', '');
        if (!from) {
            throw new Error('TWILIO_SMS_FROM is not configured');
        }

        const sent = await client.messages.create({
            from,
            to: recipient,
            body: message,
        });
        console.log(`SMS queued to ${recipient}: ${sent.sid}`);
        return sent;
    } catch (err) {
        console.error('SMS error:', err.message);
        throw err;
    }
};

module.exports = { sendWhatsApp, sendSms };
