require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const Site = require('./models/Site');

async function test() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected');
    
    // find one site
    const site = await Site.findOne();
    if (!site) {
        console.log('No site found');
        return process.exit(0);
    }
    
    console.log('Site found:', site.name);
    
    try {
        const otp = '123456';
        const expiry = new Date(Date.now() + 5 * 60 * 1000);
        
        site.deletionOtp = otp;
        site.deletionOtpExpiry = expiry;
        
        await site.save();
        console.log('Saved successfully');
    } catch (err) {
        console.error('Error saving:', err);
    }
    
    process.exit(0);
}

test();
