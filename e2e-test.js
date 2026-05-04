require('dotenv').config({ path: './.env' });
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const Site = require('./models/Site');
const Payment = require('./models/Payment');

async function runTests() {
    await mongoose.connect(process.env.MONGO_URI);
    
    let user = await User.findOne();
    if (!user) {
        user = await User.create({ name: 'Test Contractor', phone: '1234567890', password: 'password', upiId: 'test@upi' });
    }
    
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    const site = await Site.create({
        name: 'Automated Test Site',
        address: '123 Test Ave',
        clientName: 'Test Client',
        clientPhone: '0987654321',
        budget: 50000,
        phase: 'Foundation',
        owner: user._id,
        progress: 50
    });
    
    console.log(`[TEST] Created Site: ${site.name} (${site._id})`);
    
    // Create Payment via API
    try {
        const payRes = await fetch(`http://localhost:5000/api/sites/${site._id}/payments`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                milestone: 'Midpoint Test Payment',
                amount: 15000,
                clientName: site.clientName,
                clientPhone: site.clientPhone
            })
        });
        const payData = await payRes.json();
        console.log(`[TEST] Created Payment:`, payData.payment ? payData.payment._id : payData);
        
        // Add log to reach 100%
        const logRes = await fetch(`http://localhost:5000/api/sites/${site._id}/logs`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                note: 'Final touches completed.',
                progress: 50 // Adds 50 to 50 = 100%
            })
        });
        const logData = await logRes.json();
        console.log(`[TEST] Added Log for 100% completion:`, logData.message || logData._id);

        console.log('\n--- VERIFICATION REQUIRED ---');
        console.log(`PAYMENT_ID=${payData.payment ? payData.payment._id : 'N/A'}`);

    } catch (err) {
        console.error('Fetch error:', err);
    }
    
    process.exit(0);
}

runTests();
