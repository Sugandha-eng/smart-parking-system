const express = require('express');
const cors = require('cors');

const parkingRoutes = require('./routes/parkingRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const iotRoutes     = require('./routes/iotRoutes');

const app = express();

// ── CORS ───────────────────────────────────────────────────
// NOTE: '*' wildcard is broken in Express 5 + path-to-regexp v8+.
// We use a plain origin array and a regex for OPTIONS pre-flight.
const ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:3000',
    process.env.CLIENT_URL,
].filter(Boolean);

const corsOptions = {
    origin: (origin, callback) => {
        // Allow Postman / curl (no Origin header) and listed origins
        if (!origin || ALLOWED_ORIGINS.includes(origin)) {
            return callback(null, true);
        }
        callback(new Error(`CORS: Origin "${origin}" is not allowed`));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};

app.use(cors(corsOptions));

// ✅ FIX: Express 5 / Node 25 rejects bare '*' in path-to-regexp.
// Use a regex (/.*/  or /(.*)/) to handle all pre-flight OPTIONS requests.
app.options(/(.*)/, cors(corsOptions));

// ── Body Parsing ───────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Socket.IO Injection ────────────────────────────────────
// Injects req.io so every controller can emit real-time events
app.use((req, res, next) => {
    req.io = req.app.get('io');
    next();
});

// ── API Routes ─────────────────────────────────────────────
app.use('/api/parking',  parkingRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/iot',      iotRoutes);

// ── Root Health Check ──────────────────────────────────────
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Smart Parking API is running',
        timestamp: new Date().toISOString()
    });
});

// ── 404 Handler ────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} not found` });
});

// ── Global Error Handler ───────────────────────────────────
// Must have 4 arguments (err, req, res, next) for Express to treat it as an error handler
app.use((err, req, res, next) => {
    // Handle CORS errors explicitly
    if (err.message && err.message.startsWith('CORS:')) {
        return res.status(403).json({ success: false, message: err.message });
    }

    console.error('[Error]', err.stack);

    const statusCode = err.statusCode || 500;
    const message    = err.message    || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

module.exports = app;
