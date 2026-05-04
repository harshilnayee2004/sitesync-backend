const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const siteRoutes = require('./routes/siteRoutes');
const logRoutes = require('./routes/logRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const publicPaymentRoutes = require('./routes/publicPaymentRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const aiRoutes = require('./routes/aiRoutes');
const profileRoutes = require('./routes/profileRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const workerRoutes = require('./routes/workerRoutes');
require('./config/scheduler');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/sites', logRoutes);
app.use('/api/sites', attendanceRoutes);
app.use('/api/sites', inventoryRoutes);
app.use('/api/sites', workerRoutes);
app.use('/api/sites', paymentRoutes);   // payments live under /api/sites/:id/payments
app.use('/api/sites', expenseRoutes);   // expenses live under /api/sites/:id/expenses
app.use('/api/payments', publicPaymentRoutes); // keep for /api/payments/pending/all and /api/payments/public/:id
app.use('/api/ai', aiRoutes);
app.use('/api/profile', profileRoutes);

app.get('/', (req, res) => res.send('SiteSync API running'));

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected');
        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT}`);
        });
    })
    .catch(err => console.log(err));