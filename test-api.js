require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Site = require('./models/Site');
const axios = require('axios'); // Let's use fetch instead to avoid requiring axios if it's not installed

async function testApi() {
    await mongoose.connect(process.env.MONGO_URI);
    
    const user = await User.findOne();
    if (!user) return console.log('No user');
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    const site = await Site.findOne({ owner: user._id });
    if (!site) return console.log('No site');
    
    console.log(`Testing with site ${site.name} (${site._id})`);
    
    try {
        const res = await fetch(`http://localhost:5000/api/sites/${site._id}/request-delete-otp`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const text = await res.text();
        console.log('Status:', res.status);
        console.log('Response:', text.substring(0, 200));
    } catch (err) {
        console.log('Fetch error:', err);
    }
    
    process.exit(0);
}

testApi();
