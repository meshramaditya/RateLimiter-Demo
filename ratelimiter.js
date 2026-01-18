// rateLimiter.js
const mongoose = require('mongoose');


// MongoDB Schema (only used if store = 'mongo')
const rateLimitSchema = new mongoose.Schema({
ip: { type: String, required: true },
route: { type: String, required: true },
count: { type: Number, default: 1 },
windowStart: { type: Date, default: Date.now }
});

const RateLimitModel = mongoose.model('RateLimit', rateLimitSchema);

// In-memory store fallback
const memoryStore = new Map();

/**
 * Rate Limiting Middleware Factory
 * @param {Object} options
 * @param {number} options.windowMs - Time window in ms (default: 60000)
 * @param {number} options.max - Max requests per window (default: 60)
 * @param {'memory'|'mongo'} options.store - Storage type
 * @param {string} options.message - Error message
 */
function rateLimiter(options = {}) {
    const {
    windowMs = 60 * 1000,
    max = 60,
    store = 'memory',
    message = 'Too many requests, please try again later.'
    } = options;

    return async function (req, res, next) {
        try {
        const ip = req.ip || req.connection.remoteAddress || 'unknown';
        const route = req.originalUrl || req.path || '/';
        const now = Date.now();
        
        if (store === 'mongo') {
        let record = await RateLimitModel.findOne({ ip, route });
         
        if (!record) {
        await RateLimitModel.create({ ip, route, count: 1, windowStart: new Date() });
        return next();
        }

        const elapsed = now - record.windowStart.getTime();

        if (elapsed > windowMs) {
        record.count = 1;
        record.windowStart = new Date();
        await record.save();
        return next();
        }

        if (record.count >= max) {
        return res.status(429).json({ error: message });
        }

        record.count += 1;
        await record.save();
        next();
        } else {
        // In-memory logic
        const key = `${ip}:${route}`;
        let data = memoryStore.get(key);

        if (!data) {
        memoryStore.set(key, { count: 1, windowStart: now });
        return next();
        }

        const elapsed = now - data.windowStart;

        if (elapsed > windowMs) {
        memoryStore.set(key, { count: 1, windowStart: now });
        return next();
        }

        if (data.count >= max) {
        return res.status(429).json({ error: message });
        }

        data.count += 1;
        memoryStore.set(key, data);
        next();
        }
    } catch (err) {
        console.error('Rate limiter error:', err);
        next();
    }
  };
}

module.exports = rateLimiter;