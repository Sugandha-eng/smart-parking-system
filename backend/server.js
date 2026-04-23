// ⚠️  dotenv MUST be the very first require so all env vars are
// available when app.js / db.js modules are subsequently loaded.
require("dotenv").config();


const app = require('./src/app');
const http = require('http');
const { Server } = require('socket.io');
const { testConnection } = require('./src/config/db');

const PORT = process.env.PORT || 5001;

// Allowed origins — add your Vercel URL here when deploying
const ALLOWED_ORIGINS = [
    'http://localhost:5173',  // Vite dev server
    'http://localhost:3000',  // CRA fallback
    process.env.CLIENT_URL,  // Production URL from .env
].filter(Boolean); // Remove undefined entries

// ── HTTP Server ────────────────────────────────────────────
const server = http.createServer(app);

// ── Socket.IO Server ───────────────────────────────────────
const io = new Server(server, {
    cors: {
        origin: ALLOWED_ORIGINS,
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true
    },
    // Reconnection settings for better client resilience
    pingTimeout: 60000,
    pingInterval: 25000
});

io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    socket.on('disconnect', (reason) => {
        console.log(`[Socket.IO] Client disconnected: ${socket.id} | Reason: ${reason}`);
    });
});

// Share the io instance with all Express controllers via app.set()
app.set('io', io);
app.set('allowedOrigins', ALLOWED_ORIGINS);

// ── Start Server ───────────────────────────────────────────
server.listen(PORT, async () => {
    console.log(`\n✅ Server running at http://localhost:${PORT}`);
    console.log(`✅ Socket.IO listening on same port`);
    console.log(`✅ Allowed CORS origins:\n   ${ALLOWED_ORIGINS.join('\n   ')}\n`);
    // Test DB connection AFTER server is bound so the port is available
    await testConnection();
});
