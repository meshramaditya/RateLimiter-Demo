const express = require('express');
const mongoose = require('mongoose');
const rateLimiter = require('./ratelimiter');


const app = express();


// MongoDB connection (only required if using MongoDB store)
mongoose.connect('mongodb://127.0.0.1:27017/rate_limit_demo')
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));


app.use(express.json());

// Global rate limit (e.g., 100 requests/minute)
app.use(rateLimiter({ windowMs: 60 * 1000, max: 100, store: 'memory' }));


// Route-specific rate limit (e.g., 10 requests/minute)
app.get('/api/login', rateLimiter({ windowMs: 60000, max: 10, store: 'memory' }), (req, res) => {
res.json({ message: 'Login route accessed' });
});


// Normal route
app.get('/api/data', (req, res) => {
res.json({ data: 'Some public data' });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));